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
                    opcode: "Esp32DigitalWrite",
                    text: "Set Digital Pin [ESP_DPIN_OUT] Output as [ESP_DPIN_OUT_STATE]",
                    blockType: "command",
                    arguments: {
                        ESP_DPIN_OUT: {
                            type: "string",
                            menu: "ESP_DPIN_OUT",
                            defaultValue: "2",
                        },
                        ESP_DPIN_OUT_STATE: {
                            type: "string",
                            menu: "ESP_DPIN_OUT_STATE",
                            defaultValue: "1",
                        },
                    },
                },
                {
                    opcode: "Esp32AnalogWrite",
                    text: "Set PWM Pin [ESP_PWMPIN_OUT] Output as [ESP_DPIN_OUT_VALUE]",
                    blockType: "command",
                    arguments: {
                        ESP_PWMPIN_OUT: {
                            type: "string",
                            menu: "ESP_PWMPIN_OUT",
                            defaultValue: "2",
                        },
                        ESP_DPIN_OUT_VALUE: {
                            type: "number",
                            defaultValue: 255,
                        },
                    },
                },
                "---",
                {
                    opcode: "Esp32DigitalRead",
                    blockType: "Boolean",
                    text: "Read Digital Pin [ESP_DPIN_IN]",
                    arguments: {
                        ESP_DPIN_IN: {
                            type: "number",
                            menu: "ESP_DPIN_IN",
                            defaultValue: 4,
                        },
                    },
                },
                {
                    opcode: "Esp32AnalogRead",
                    blockType: "reporter",
                    text: "Read Analog Pin [ESP_APIN_IN]",
                    arguments: {
                        ESP_APIN_IN: {
                            type: "number",
                            menu: "ESP_APIN_IN",
                            defaultValue: 39,
                        },
                    },
                },

                // {
                //     opcode: "connect",
                //     blockType: "command",
                //     text: "connect to ESP32",
                // },
                // {
                //     opcode: "disconnect",
                //     blockType: "command",
                //     text: "disconnect ESP32",
                // },
                // {
                //     opcode: "send",
                //     blockType: "command",
                //     text: "send [TEXT] to ESP32",
                //     arguments: {
                //         TEXT: {
                //             type: "string",
                //             defaultValue: "hello",
                //         },
                //     },
                // },

                // {
                //     opcode: "lastMessage",
                //     blockType: "reporter",
                //     text: "last ESP32 message",
                // },
                // {
                //     opcode: "isConnected",
                //     blockType: "Boolean",
                //     text: "ESP32 connected?",
                // },
            ],
            menus: {
                ESP_DPIN_OUT: {
                    acceptReporters: true,
                    items: [
                        {
                            text: "IO0",

                            value: "0",
                        },
                        {
                            text: "IO2",

                            value: "2",
                        },
                        {
                            text: "IO4",

                            value: "4",
                        },
                        {
                            text: "IO5",

                            value: "5",
                        },
                        {
                            text: "IO12",

                            value: "12",
                        },
                        {
                            text: "IO13",

                            value: "13",
                        },
                        {
                            text: "IO14",

                            value: "4",
                        },
                        {
                            text: "IO15",

                            value: "15",
                        },
                        {
                            text: "IO17",

                            value: "17",
                        },
                        {
                            text: "IO18",

                            value: "18",
                        },
                        {
                            text: "IO19",

                            value: "19",
                        },
                        {
                            text: "IO21",

                            value: "21",
                        },
                        {
                            text: "IO22",

                            value: "22",
                        },
                        {
                            text: "IO23",

                            value: "23",
                        },
                        {
                            text: "IO25",

                            value: "25",
                        },
                        {
                            text: "IO26",

                            value: "26",
                        },
                        {
                            text: "IO27",

                            value: "27",
                        },
                        {
                            text: "IO32",

                            value: "32",
                        },
                        {
                            text: "IO33",

                            value: "33",
                        },
                    ],
                },
                ESP_DPIN_OUT_STATE: {
                    acceptReporters: true,
                    items: [
                        {
                            text: "HIGH",

                            value: "1",
                        },
                        {
                            text: "LOW",

                            value: "0",
                        },
                    ],
                },
                ESP_PWMPIN_OUT: {
                    acceptReporters: true,
                    items: [
                        {
                            text: "IO2",

                            value: "2",
                        },

                        {
                            text: "IO5",

                            value: "5",
                        },
                        {
                            text: "IO12",

                            value: "12",
                        },
                        {
                            text: "IO13",

                            value: "13",
                        },
                        {
                            text: "IO14",

                            value: "4",
                        },
                        {
                            text: "IO15",

                            value: "15",
                        },

                        {
                            text: "IO18",

                            value: "18",
                        },
                        {
                            text: "IO19",

                            value: "19",
                        },
                        {
                            text: "IO21",

                            value: "21",
                        },
                        {
                            text: "IO22",

                            value: "22",
                        },

                        {
                            text: "IO25",

                            value: "25",
                        },
                        {
                            text: "IO26",

                            value: "26",
                        },
                        {
                            text: "IO27",

                            value: "27",
                        },
                    ],
                },
                ESP_APIN_IN: {
                    acceptReporters: true,
                    items: [
                        {
                            text: "IO32",

                            value: "32",
                        },

                        {
                            text: "IO33",

                            value: "33",
                        },
                        {
                            text: "IO34",

                            value: "34",
                        },
                        {
                            text: "IO35",

                            value: "35",
                        },
                        {
                            text: "IO36",

                            value: "36",
                        },
                        {
                            text: "IO37",

                            value: "37",
                        },

                        {
                            text: "IO38",

                            value: "38",
                        },
                        {
                            text: "IO39",

                            value: "39",
                        },
                    ],
                },
                ESP_DPIN_IN: {
                    acceptReporters: true,
                    items: [
                        {
                            text: "IO0",

                            value: "0",
                        },
                        {
                            text: "IO2",

                            value: "2",
                        },
                        {
                            text: "IO4",

                            value: "4",
                        },
                        {
                            text: "IO5",

                            value: "5",
                        },
                        {
                            text: "IO12",

                            value: "12",
                        },
                        {
                            text: "IO13",

                            value: "13",
                        },
                        {
                            text: "IO14",

                            value: "4",
                        },
                        {
                            text: "IO15",

                            value: "15",
                        },
                        {
                            text: "IO17",

                            value: "17",
                        },
                        {
                            text: "IO18",

                            value: "18",
                        },
                        {
                            text: "IO19",

                            value: "19",
                        },
                        {
                            text: "IO21",

                            value: "21",
                        },
                        {
                            text: "IO22",

                            value: "22",
                        },
                        {
                            text: "IO23",

                            value: "23",
                        },
                        {
                            text: "IO25",

                            value: "25",
                        },
                        {
                            text: "IO26",

                            value: "26",
                        },
                        {
                            text: "IO27",

                            value: "27",
                        },
                        {
                            text: "IO32",

                            value: "32",
                        },
                        {
                            text: "IO33",

                            value: "33",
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
    //     async connect() {
    //         if (!("serial" in navigator)) {
    //             alert("Web Serial not supported in this browser.");
    //             return;
    //         }

    //         try {
    //             this.port = await navigator.serial.requestPort();
    //             await this.port.open({ baudRate: 115200 });

    //             this._isConnected = true;
    //             this.keepReading = true;

    //             // Setup decoding
    //             const decoder = new TextDecoderStream();
    //             this.port.readable.pipeTo(decoder.writable);
    //             this.reader = decoder.readable.getReader();

    //             // Setup writer
    //             this.writer = this.port.writable.getWriter();

    //             this._readLoop();

    //             console.log("ESP32 connected.");
    //         } catch (err) {
    //             alert("Connection failed: " + err.message);
    //         }
    //     }

    //     // --- Read Loop ---
    //     async _readLoop() {
    //         try {
    //             while (this.keepReading) {
    //                 const { value, done } = await this.reader.read();
    //                 if (done) break;

    //                 const lines = value.split("\n");

    //                 for (let line of lines) {
    //                     line = line.trim();
    //                     if (!line) continue;

    //                     this.lastData = line;

    //                     // Trigger hat block
    //                     this.runtime.startHats("esp32serial_whenEsp32Start");
    //                 }
    //             }
    //         } catch (err) {
    //             console.error("Read error:", err);
    //         } finally {
    //             if (this.reader) this.reader.releaseLock();
    //         }
    //     }

    //     // --- Sending ---
    //     async send(args) {
    //         if (!this._isConnected || !this.writer) return;

    //         try {
    //             await this.writer.write(new TextEncoder().encode(args.TEXT + "\n"));
    //         } catch (err) {
    //             console.error("Send failed:", err);
    //         }
    //     }

    //     // --- Reporters ---
    //     lastMessage() {
    //         return this.lastData;
    //     }

    //     isConnected() {
    //         return this._isConnected;
    //     }

    //     // --- Disconnect ---
    //     async disconnect() {
    //         this.keepReading = false;
    //         this._isConnected = false;

    //         if (this.reader) {
    //             try {
    //                 await this.reader.cancel();
    //             } catch (e) {}
    //             this.reader.releaseLock();
    //             this.reader = null;
    //         }

    //         if (this.writer) {
    //             try {
    //                 this.writer.releaseLock();
    //             } catch (e) {}
    //             this.writer = null;
    //         }

    //         if (this.port) {
    //             try {
    //                 await this.port.close();
    //             } catch (e) {}
    //             this.port = null;
    //         }

    //         console.log("ESP32 disconnected.");
    //     }
}

module.exports = ESP32SerialExtension;
