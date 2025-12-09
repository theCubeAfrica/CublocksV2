// src/extensions/scratch3_esp32serial/index.js

const ArgumentType = require("../../extension-support/argument-type");
const BlockType = require("../../extension-support/block-type");
const Cast = require("../../util/cast");

class ESP32SerialExtension {
    constructor(runtime) {
        this.runtime = runtime;

        // Register THIS object as the peripheral (just like micro:bit does)
        this.runtime.registerPeripheralExtension("esp32serial", this);

        this.port = null;
        this.reader = null;
        this.keepReading = true;
        this.lastData = "";
    }

    getInfo() {
        return {
            id: "esp32serial",
            name: "ESP32",
            showStatusButton: true, // This is ALL you need for the modal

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
            ],
            menus: {
                ESP_DPIN_OUT: {
                    acceptReporters: true,
                    items: [
                        "0",
                        "2",
                        "4",
                        "5",
                        "12",
                        "13",
                        "14",
                        "15",
                        "17",
                        "18",
                        "19",
                        "21",
                        "22",
                        "23",
                        "25",
                        "26",
                        "27",
                        "32",
                        "33",
                    ],
                },
                ESP_DPIN_OUT_STATE: {
                    acceptReporters: true,
                    items: [
                        { text: "HIGH", value: "1" },
                        { text: "LOW", value: "0" },
                    ],
                },
                ESP_PWMPIN_OUT: {
                    acceptReporters: true,
                    items: [
                        "2",
                        "5",
                        "12",
                        "13",
                        "14",
                        "15",
                        "18",
                        "19",
                        "21",
                        "22",
                        "25",
                        "26",
                        "27",
                    ],
                },
                ESP_APIN_IN: {
                    acceptReporters: true,
                    items: ["32", "33", "34", "35", "36", "37", "38", "39"],
                },
                ESP_DPIN_IN: {
                    acceptReporters: true,
                    items: [
                        "0",
                        "2",
                        "4",
                        "5",
                        "12",
                        "13",
                        "14",
                        "15",
                        "17",
                        "18",
                        "19",
                        "21",
                        "22",
                        "23",
                        "25",
                        "26",
                        "27",
                        "32",
                        "33",
                    ],
                },
            },
        };
    }

    // REQUIRED: called when user clicks the green dot
    scan() {
        // Just trigger a refresh — the modal will call connect() later
        this.runtime.startHats("esp32serial_whenEsp32Start"); // optional
    }

    // REQUIRED: called when user picks a port
    async connect(id) {
        if (id === "new" || !this.port) {
            try {
                this.port = await navigator.serial.requestPort();
                await this.port.open({ baudRate: 115200 });
                this._startReading();
                this.runtime.emit(
                    this.runtime.constructor.PERIPHERAL_CONNECTED,
                );
            } catch (e) {
                console.error("Connection failed:", e);
            }
        }
    }

    disconnect() {
        this.keepReading = false;
        if (this.reader) this.reader.cancel();
        if (this.port) this.port.close();
        this.port = null;
        this.reader = null;
        this.runtime.emit(this.runtime.constructor.PERIPHERAL_DISCONNECTED);
    }

    isConnected() {
        return !!this.port;
    }

    async _startReading() {
        if (!this.port?.readable) return;
        const reader = this.port.readable.getReader();
        this.reader = reader;
        try {
            while (this.keepReading) {
                const { value, done } = await reader.read();
                if (done) break;
                if (value) {
                    const text = new TextDecoder().decode(value, {
                        stream: true,
                    });
                    this.lastData += text;
                }
            }
        } catch (e) {
            console.error("Read error:", e);
        } finally {
            reader.releaseLock();
        }
    }

    async write(data) {
        if (!this.port?.writable) return;
        const writer = this.port.writable.getWriter();
        await writer.write(
            typeof data === "string" ? new TextEncoder().encode(data) : data,
        );
        writer.releaseLock();
    }

    // Your blocks
    whenEsp32Start() {}

    Esp32DigitalWrite(args) {
        if (this.isConnected()) {
            this.write(`D${args.ESP_DPIN_OUT}:${args.ESP_DPIN_OUT_STATE}\n`);
        }
    }

    Esp32AnalogWrite(args) {
        if (this.isConnected()) {
            const value = Math.round(Cast.toNumber(args.ESP_DPIN_OUT_VALUE));
            this.write(`P${args.ESP_PWMPIN_OUT}:${value}\n`);
        }
    }

    Esp32DigitalRead() {
        return 0;
    }
    Esp32AnalogRead() {
        return 0;
    }
}

module.exports = ESP32SerialExtension;
