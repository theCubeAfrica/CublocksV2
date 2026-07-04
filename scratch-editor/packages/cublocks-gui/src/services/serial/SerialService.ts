export class SerialService {
    private port: any = null;
    private reader: any = null;
    private decoder = new TextDecoder();

    private outputListeners: ((text: string) => void)[] = [];
    private statusListeners: ((status: string) => void)[] = [];

    async connect() {
        if (this.port) return;

        if (!(navigator as any).serial) {
            throw new Error("Web Serial API not supported");
        }

        const port = await (navigator as any).serial.requestPort();
        await port.open({ baudRate: 115200 });

        this.port = port;
        this.reader = port.readable?.getReader() || null;

        this.emitStatus("Connected");

        this.startReading();
    }

    async disconnect() {
        try {
            if (this.reader) {
                await this.reader.cancel();
                this.reader.releaseLock();
                this.reader = null;
            }

            if (this.port) {
                await this.port.close();
                this.port = null;
            }

            this.emitStatus("Disconnected");
        } catch (err) {
            console.error(err);
        }
    }

    isConnected() {
        return !!this.port;
    }

    getStatus() {
        return this.port ? "Connected" : "Disconnected";
    }

    getPort() {
        return this.port;
    }

    onStatus(callback: (status: string) => void) {
        this.statusListeners.push(callback);

        return () => {
            this.statusListeners = this.statusListeners.filter(
                (cb) => cb !== callback,
            );
        };
    }

    onOutput(callback: (text: string) => void) {
        this.outputListeners.push(callback);

        return () => {
            this.outputListeners = this.outputListeners.filter(
                (cb) => cb !== callback,
            );
        };
    }

    private emitStatus(status: string) {
        this.statusListeners.forEach((cb) => cb(status));
    }

    private emitOutput(text: string) {
        this.outputListeners.forEach((cb) => cb(text));
    }

    private async startReading() {
        if (!this.reader) return;

        try {
            while (true) {
                const { value, done } = await this.reader.read();

                if (done) break;

                if (value) {
                    const text = this.decoder.decode(value, {
                        stream: true,
                    });

                    this.emitOutput(text);
                }
            }
        } catch (err) {
            console.error(err);
        } finally {
            this.emitStatus("Disconnected");
        }
    }

    async sendCtrl(char: string) {
        if (!this.port?.writable) return;

        const writer = this.port.writable.getWriter();

        try {
            await writer.write(new TextEncoder().encode(char));
        } finally {
            writer.releaseLock();
        }
    }

    async sendCommand(command: string) {
        if (!this.port?.writable) return;

        const writer = this.port.writable.getWriter();

        try {
            await writer.write(new TextEncoder().encode(command + "\r"));
        } finally {
            writer.releaseLock();
        }
    }

    async executeInRawRepl(code: string) {
        if (!this.port) {
            throw new Error("Device not connected");
        }

        await this.sendCtrl("\x03");
        await this.sleep(300);

        await this.sendCtrl("\x01");
        await this.sleep(200);

        const writer = this.port.writable.getWriter();

        try {
            await writer.write(new TextEncoder().encode(code));
            await writer.write(new TextEncoder().encode("\x04"));
        } finally {
            writer.releaseLock();
        }

        await this.sleep(500);
    }

    async stopExecution() {
        await this.sendCtrl("\x03");
        this.emitStatus("Stopped");
    }

    async softReset() {
        await this.sendCtrl("\x04");
        this.emitStatus("Connected");
    }

    private sleep(ms: number) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }
}
