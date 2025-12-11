class CommunicationExtension {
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
            id: "communication",
            name: "Communication",

            color1: "#ff6b3d",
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

    // These must exist or VM will crash
    Esp32DigitalWrite(args) {
        console.log("DigitalWrite called", args);
        // optionally send over serial
    }

    Esp32AnalogWrite(args) {
        console.log("AnalogWrite called", args);
    }

    Esp32DigitalRead(args) {
        console.log("DigitalRead called", args);
        return 0; // if it's a reporter block
    }

    Esp32AnalogRead(args) {
        console.log("AnalogRead called", args);
        return 0; // if it's a reporter block
    }
}

module.exports = CommunicationExtension;
