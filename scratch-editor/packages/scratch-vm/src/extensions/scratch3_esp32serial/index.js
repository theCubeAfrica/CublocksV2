class ESP32SerialExtension {
    constructor(runtime) {
        this.runtime = runtime;

        // State
        this._isConnected = false;
        this.lastData = "";

        // Serial objects
        this.port = null;
        this.reader = null;
        this.writer = null;
        this.keepReading = true;
    }

    getInfo() {
        return {
            id: "esp32serial",
            name: "ESP32 Serial",

            color1: "#0055D1",
            color2: "#003C97",

            blocks: [
                {
                    opcode: "whenEsp32Start",
                    blockType: "hat",
                    text: "when ESP32 Start",
                },
                {
                    opcode: "setMotorDirection",
                    text: "set [MOTOR_ID] direction to [MOTOR_DIRECTION]",
                    blockType: "command",
                    arguments: {
                        MOTOR_ID: {
                            type: "string",
                            menu: "MOTOR_ID",
                            defaultValue: "1",
                        },
                        MOTOR_DIRECTION: {
                            type: "string",
                            menu: "MOTOR_DIRECTION",
                            defaultValue: "1",
                        },
                    },
                },
                "---",

                {
                    opcode: "connect",
                    blockType: "command",
                    text: "connect to ESP32",
                },
                {
                    opcode: "disconnect",
                    blockType: "command",
                    text: "disconnect ESP32",
                },
                {
                    opcode: "send",
                    blockType: "command",
                    text: "send [TEXT] to ESP32",
                    arguments: {
                        TEXT: {
                            type: "string",
                            defaultValue: "hello",
                        },
                    },
                },
                "---",
                {
                    opcode: "lastMessage",
                    blockType: "reporter",
                    text: "last ESP32 message",
                },
                {
                    opcode: "isConnected",
                    blockType: "Boolean",
                    text: "ESP32 connected?",
                },
            ],
            menus: {
                MOTOR_ID: {
                    acceptReporters: true,
                    items: [
                        {
                            text: "motor",

                            value: "WeDo2MotorLabel.DEFAULT",
                        },
                        {
                            text: "motor A",

                            value: "WeDo2MotorLabel.A",
                        },
                    ],
                },
                MOTOR_DIRECTION: {
                    acceptReporters: true,
                    items: [
                        {
                            text: "this way",

                            value: "1",
                        },
                        {
                            text: "that way",

                            value: "-1",
                        },
                        {
                            text: "reverse",

                            value: "2",
                        },
                    ],
                },

                OP: {
                    acceptReporters: true,
                    items: ["<", ">"],
                },
            },
        };
    }

    // Required hat function (empty)
    whenEsp32Start() {}

    // --- Connection ---
    async connect() {
        if (!("serial" in navigator)) {
            alert("Web Serial not supported in this browser.");
            return;
        }

        try {
            this.port = await navigator.serial.requestPort();
            await this.port.open({ baudRate: 115200 });

            this._isConnected = true;
            this.keepReading = true;

            // Setup decoding
            const decoder = new TextDecoderStream();
            this.port.readable.pipeTo(decoder.writable);
            this.reader = decoder.readable.getReader();

            // Setup writer
            this.writer = this.port.writable.getWriter();

            this._readLoop();

            console.log("ESP32 connected.");
        } catch (err) {
            alert("Connection failed: " + err.message);
        }
    }

    // --- Read Loop ---
    async _readLoop() {
        try {
            while (this.keepReading) {
                const { value, done } = await this.reader.read();
                if (done) break;

                const lines = value.split("\n");

                for (let line of lines) {
                    line = line.trim();
                    if (!line) continue;

                    this.lastData = line;

                    // Trigger hat block
                    this.runtime.startHats("esp32serial_whenEsp32Start");
                }
            }
        } catch (err) {
            console.error("Read error:", err);
        } finally {
            if (this.reader) this.reader.releaseLock();
        }
    }

    // --- Sending ---
    async send(args) {
        if (!this._isConnected || !this.writer) return;

        try {
            await this.writer.write(new TextEncoder().encode(args.TEXT + "\n"));
        } catch (err) {
            console.error("Send failed:", err);
        }
    }

    // --- Reporters ---
    lastMessage() {
        return this.lastData;
    }

    isConnected() {
        return this._isConnected;
    }

    // --- Disconnect ---
    async disconnect() {
        this.keepReading = false;
        this._isConnected = false;

        if (this.reader) {
            try {
                await this.reader.cancel();
            } catch (e) {}
            this.reader.releaseLock();
            this.reader = null;
        }

        if (this.writer) {
            try {
                this.writer.releaseLock();
            } catch (e) {}
            this.writer = null;
        }

        if (this.port) {
            try {
                await this.port.close();
            } catch (e) {}
            this.port = null;
        }

        console.log("ESP32 disconnected.");
    }
}

module.exports = ESP32SerialExtension;
