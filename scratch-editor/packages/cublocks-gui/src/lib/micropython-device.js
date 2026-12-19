/**
 * Talk to a MicroPython board (ESP32) over the serial port, the way Thonny does:
 * list, open, save and delete files on the board, and run a script.
 *
 * It uses MicroPython's "raw REPL" (Ctrl+A). In raw REPL the board runs a block of
 * code sent to it and answers with:  OK <output> \x04 <error> \x04 >
 *
 * The caller provides two functions:
 *   write(text)          send text to the board
 *   setCapture(fn|null)  while fn is set, every piece of text the board sends goes
 *                        to fn instead of the terminal
 */

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

const RAW_PROMPT = 'raw REPL; CTRL-B to exit\r\n>';
const FRIENDLY_PROMPT = '>>> ';

// Send long code in small pieces with a short pause, so the board's
// serial buffer does not overflow (same idea as Thonny and mpremote).
const WRITE_CHUNK = 256;
const WRITE_PAUSE_MS = 10;

// File contents travel as hex, so any byte (and any language) survives.
const HEX_LINE_BYTES = 256;

const toHex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
const fromHex = hex => {
    const clean = hex.replace(/[^0-9a-f]/gi, '');
    const out = new Uint8Array(clean.length / 2);
    for (let i = 0; i < out.length; i++) out[i] = parseInt(clean.substr(i * 2, 2), 16);
    return out;
};

// A Python string literal for a path, e.g. '/lib/motor.py'
const pyString = s => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;

export const joinPath = (dir, name) => (dir.endsWith('/') ? dir : `${dir}/`) + name;

export class DeviceError extends Error {}

export default class MicroPythonDevice {
    constructor ({write, setCapture}) {
        this._write = write;
        this._setCapture = setCapture;
        this._buffer = '';
        this._waiters = [];
        this._busy = false;
        // Board jobs run one after another (e.g. open a file, then delete it)
        this._queue = Promise.resolve();
    }

    get busy () {
        return this._busy;
    }

    // ---------- low level ----------

    _onData (text) {
        this._buffer += text;
        // A late greeting can never be part of real output: drop it
        if (this._buffer.includes(RAW_PROMPT) && this._buffer.indexOf('OK') !== -1) {
            const ok = this._buffer.indexOf('OK');
            this._buffer = this._buffer.slice(0, ok + 2) + this._buffer.slice(ok + 2).split(RAW_PROMPT).join('');
        }
        this._waiters = this._waiters.filter(w => !w.check());
    }

    // Wait until the text received so far makes test() true
    _waitFor (test, timeoutMs, what) {
        return new Promise((resolve, reject) => {
            const waiter = {
                check: () => {
                    const result = test(this._buffer);
                    if (result) {
                        clearTimeout(waiter.timer);
                        resolve(result);
                        return true;
                    }
                    return false;
                }
            };
            waiter.timer = setTimeout(() => {
                this._waiters = this._waiters.filter(w => w !== waiter);
                reject(new DeviceError(`The board did not answer (${what}).`));
            }, timeoutMs);
            if (!waiter.check()) this._waiters.push(waiter);
        });
    }

    async _writeSlowly (text) {
        for (let i = 0; i < text.length; i += WRITE_CHUNK) {
            await this._write(text.slice(i, i + WRITE_CHUNK));
            if (text.length > WRITE_CHUNK) await sleep(WRITE_PAUSE_MS);
        }
    }

    async _enterRaw () {
        // Stop whatever is running (twice, like Thonny), then Ctrl+A
        await this._write('\r\x03\x03');
        await sleep(150);
        this._buffer = '';
        // Wait longer on each try. The buffer is kept between tries, so a late
        // answer to an earlier Ctrl+A still counts.
        const waits = [1500, 3000, 5000];
        for (let attempt = 0; attempt < waits.length; attempt++) {
            // Only press Ctrl+A again if the board has not answered the last one
            if (!this._buffer.includes(RAW_PROMPT)) await this._write('\x01');
            try {
                await this._waitFor(b => b.includes(RAW_PROMPT), waits[attempt], 'raw REPL');
                // A slow board (e.g. just after connecting) can still be sending
                // greetings for earlier Ctrl+A presses. Wait until it goes quiet.
                await this._settle();
                return;
            } catch (e) {
                // A busy program may need another Ctrl+C
                await this._write('\x03\x03');
                await sleep(300);
            }
        }
        throw new DeviceError('Could not get the board\'s attention. Press Stop or the board\'s EN/RESET button, then try again.');
    }

    // Wait until nothing new has arrived for a moment, then forget it
    async _settle (quietMs = 150, maxMs = 2000) {
        const start = Date.now();
        let seen = -1;
        while (this._buffer.length !== seen && Date.now() - start < maxMs) {
            seen = this._buffer.length;
            await sleep(quietMs);
        }
        this._buffer = '';
    }

    // Wait for the board's "OK" (code received). Extra "raw REPL; CTRL-B to exit"
    // greetings in front of it are ignored. Afterwards the buffer starts at "OK".
    async _waitForOK (timeoutMs) {
        const found = await this._waitFor(b => {
            const clean = b.split(RAW_PROMPT).join('');
            const ok = clean.indexOf('OK');
            if (ok !== -1) return {clean, ok};
            if (clean.replace(/^[>\s]+/, '').includes('\x04')) return {clean, ok: -1};
            return false;
        }, timeoutMs, 'code received');
        if (found.ok === -1) {
            const why = found.clean.replace(/[\x04>]/g, ' ').trim();
            throw new DeviceError(`The board refused the code${why ? `: ${why}` : '.'}`);
        }
        this._buffer = found.clean.slice(found.ok);
    }

    async _exitRaw () {
        this._buffer = '';
        await this._write('\x02');
        try {
            await this._waitFor(b => b.endsWith(FRIENDLY_PROMPT), 1500, 'normal REPL');
        } catch (e) {
            // Not important: the board is usable anyway
        }
    }

    // Run code in raw REPL and return what it printed. Throws if it raised an error.
    async _exec (code, timeoutMs = 10000) {
        this._buffer = '';
        await this._writeSlowly(code);
        await this._write('\x04');
        await this._waitForOK(5000);
        await this._waitFor(b => {
            const parts = b.slice(2).split('\x04');
            return parts.length >= 3 && parts[2].startsWith('>');
        }, timeoutMs, 'running code');
        const [out, err] = this._buffer.slice(2).split('\x04');
        if (err && err.trim()) {
            const lines = err.trim().split(/\r?\n/);
            throw new DeviceError(lines[lines.length - 1]);
        }
        return out.replace(/\r\n/g, '\n');
    }

    // Run one task in raw REPL with the terminal paused, then go back to the
    // normal >>> prompt. Tasks wait for the one before them to finish.
    _session (task) {
        const job = this._queue.then(() => this._runSession(task));
        this._queue = job.catch(() => {});
        return job;
    }

    async _runSession (task) {
        this._busy = true;
        this._buffer = '';
        this._setCapture(text => this._onData(text));
        try {
            await this._enterRaw();
            return await task();
        } finally {
            try {
                await this._exitRaw();
            } finally {
                this._setCapture(null);
                this._waiters.forEach(w => clearTimeout(w.timer));
                this._waiters = [];
                this._busy = false;
            }
        }
    }

    // ---------- file operations ----------

    /**
     * List a folder on the board.
     * @returns {Promise<Array<{name: string, isDir: boolean, size: number}>>}
     *          folders first, then files, each sorted by name
     */
    listDir (path = '/') {
        return this._session(async () => {
            const out = await this._exec([
                'import os',
                `_p=${pyString(path)}`,
                'for _n in os.listdir(_p):',
                ' _s=os.stat((_p if _p.endswith("/") else _p+"/")+_n)',
                ' print("%s\\t%d\\t%d" % (_n, 1 if _s[0] & 0x4000 else 0, _s[6]))',
                ''
            ].join('\n'));
            return out.split('\n')
                .filter(line => line.includes('\t'))
                .map(line => {
                    const [name, isDir, size] = line.split('\t');
                    return {name, isDir: isDir === '1', size: Number(size)};
                })
                .sort((a, b) => (b.isDir - a.isDir) || a.name.localeCompare(b.name));
        });
    }

    /** Read a file from the board as text (UTF-8) */
    readFile (path) {
        return this._session(async () => {
            const out = await this._exec([
                'import ubinascii',
                `with open(${pyString(path)},"rb") as _f:`,
                ' while True:',
                `  _b=_f.read(${HEX_LINE_BYTES})`,
                '  if not _b: break',
                '  print(ubinascii.hexlify(_b).decode())',
                ''
            ].join('\n'), 30000);
            return new TextDecoder().decode(fromHex(out));
        });
    }

    /**
     * Save text to a file on the board. It is written to a temporary file first
     * and then renamed, so a broken connection cannot leave half a file behind.
     */
    writeFile (path, text, onProgress) {
        const bytes = new TextEncoder().encode(text);
        return this._session(async () => {
            const tmp = `${path}.cbtmp`;
            await this._exec([
                'import ubinascii',
                `_f=open(${pyString(tmp)},"wb")`,
                '_w=_f.write',
                '_h=ubinascii.unhexlify',
                ''
            ].join('\n'));
            // Send the content in blocks so a big file does not overflow the board
            const BLOCK = 1024;
            for (let i = 0; i < bytes.length; i += BLOCK) {
                const lines = [];
                const block = bytes.subarray(i, i + BLOCK);
                for (let j = 0; j < block.length; j += HEX_LINE_BYTES) {
                    lines.push(`_w(_h('${toHex(block.subarray(j, j + HEX_LINE_BYTES))}'))`);
                }
                await this._exec(`${lines.join('\n')}\n`, 15000);
                if (onProgress) onProgress(Math.round(((i + block.length) / bytes.length) * 100));
            }
            await this._exec([
                '_f.close()',
                'import os',
                'try:',
                ` os.remove(${pyString(path)})`,
                'except OSError:',
                ' pass',
                `os.rename(${pyString(tmp)},${pyString(path)})`,
                'del _f,_w,_h',
                ''
            ].join('\n'));
            if (onProgress) onProgress(100);
        });
    }

    /** Delete a file (or an empty folder) on the board */
    remove (path, isDir = false) {
        return this._session(() => this._exec([
            'import os',
            `os.${isDir ? 'rmdir' : 'remove'}(${pyString(path)})`,
            ''
        ].join('\n')));
    }

    /** Make a folder on the board */
    mkdir (path) {
        return this._session(() => this._exec(`import os\nos.mkdir(${pyString(path)})\n`));
    }

    // ---------- running a script ----------

    /**
     * Run a script on the board, like Thonny's Run (F5).
     * Its output is passed to onOutput as it arrives; errors come too.
     * Resolves when the script ends (or is stopped with stop()).
     */
    async run (code, onOutput) {
        if (this._busy) throw new DeviceError('The board is busy. Wait a moment and try again.');
        this._busy = true;
        this._buffer = '';
        this._stopRequested = false;
        this._setCapture(text => this._onData(text));
        let finished = false;
        try {
            await this._enterRaw();
            this._buffer = '';
            await this._writeSlowly(code);
            await this._write('\x04');
            await this._waitForOK(5000);
            // Stop was pressed while the board was still getting ready
            if (this._stopRequested) await this._write('\x03');

            // Stream the output. Raw REPL ends with: \x04 <error> \x04 >
            let shown = 2; // skip "OK"
            const flush = () => {
                const b = this._buffer;
                const end = b.indexOf('\x04', 2);
                const visibleEnd = end === -1 ? b.length : end;
                if (visibleEnd > shown) {
                    onOutput(b.slice(shown, visibleEnd), false);
                    shown = visibleEnd;
                }
                if (end !== -1) {
                    const second = b.indexOf('\x04', end + 1);
                    if (second !== -1 && b.length > second + 1) {
                        const err = b.slice(end + 1, second);
                        if (err) onOutput(err, true);
                        return true;
                    }
                }
                return false;
            };
            this._setCapture(text => {
                this._buffer += text;
                if (!finished && flush()) finished = true;
                this._waiters = this._waiters.filter(w => !w.check());
            });
            // Output that arrived together with "OK"
            if (flush()) finished = true;
            // Scripts may run for a long time (or forever, until Stop)
            await this._waitFor(() => finished, 7 * 24 * 3600 * 1000, 'script');
        } finally {
            try {
                await this._exitRaw();
            } finally {
                this._setCapture(null);
                this._waiters.forEach(w => clearTimeout(w.timer));
                this._waiters = [];
                this._busy = false;
            }
        }
    }

    /** Stop a running script (Ctrl+C) */
    stop () {
        this._stopRequested = true;
        return this._write('\x03');
    }
}
