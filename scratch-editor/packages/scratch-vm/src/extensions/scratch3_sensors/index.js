class SensorsExtension {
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
            id: "sensors",
            name: "Sensors",

            color1: "#1083ef",
            color2: "#1083ef",

            blocks: [
                {
                    opcode: "DigitalSensorRead",
                    blockType: "Boolean",
                    text: "Read Digital Sensor[D_SENSOR_TYPE] at [SENSOR_DPIN_IN]",
                    arguments: {
                        D_SENSOR_TYPE: {
                            type: "number",
                            menu: "D_SENSOR_TYPE",
                            defaultValue: 1,
                        },
                        SENSOR_DPIN_IN: {
                            type: "number",
                            menu: "SENSOR_DPIN_IN",
                            defaultValue: 4,
                        },
                    },
                },
                {
                    opcode: "AnalogSensorRead",
                    blockType: "reporter",
                    text: "Read Analog Sensor [A_SENSOR_TYPE] at [SENSOR_APIN_IN]",
                    arguments: {
                        A_SENSOR_TYPE: {
                            type: "number",
                            menu: "A_SENSOR_TYPE",
                            defaultValue: 1,
                        },
                        SENSOR_APIN_IN: {
                            type: "number",
                            menu: "SENSOR_APIN_IN",
                            defaultValue: 39,
                        },
                    },
                },
                {
                    opcode: "TouchSensorRead",
                    blockType: "reporter",
                    text: "Read Touch Sensor at Pin [SENSOR_TPIN_IN]",
                    arguments: {
                        SENSOR_TPIN_IN: {
                            type: "number",
                            menu: "SENSOR_TPIN_IN",
                            defaultValue: 4,
                        },
                    },
                },

                "---",
                {
                    opcode: "DHTSensorMesure",
                    text: "Update DTH sensor Measurements",
                    blockType: "command",
                },
                {
                    opcode: "DHTSensorRead",
                    blockType: "reporter",
                    text: "Get [DATA_TYPE] from [DHT_SENSOR_TYPE] sensor at Pin [DHT_SENSOR_PIN]",
                    arguments: {
                        DATA_TYPE: {
                            type: "number",
                            menu: "DATA_TYPE",
                            defaultValue: "temperature",
                        },
                        DHT_SENSOR_TYPE: {
                            type: "number",
                            menu: "DHT_SENSOR_TYPE",
                            defaultValue: "DHT11",
                        },
                        DHT_SENSOR_PIN: {
                            type: "number",
                            menu: "DHT_SENSOR_PIN",
                            defaultValue: 18,
                        },
                    },
                },
            ],
            menus: {
                DATA_TYPE: {
                    acceptReporters: true,
                    items: [
                        {
                            text: "Temperature",

                            value: "temperature",
                        },
                        {
                            text: "Humidity",

                            value: "humidity",
                        },
                    ],
                },
                DHT_SENSOR_TYPE: {
                    acceptReporters: true,
                    items: [
                        {
                            text: "DHT11",

                            value: "DHT11",
                        },
                        {
                            text: "DHT22",

                            value: "DHT22",
                        },
                    ],
                },
                DHT_SENSOR_PIN: {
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
                D_SENSOR_TYPE: {
                    acceptReporters: true,
                    items: [
                        {
                            text: "PIR",

                            value: "1",
                        },
                        {
                            text: "IR(Proximity)",

                            value: "2",
                        },
                        {
                            text: "Soil Moisture",

                            value: "3",
                        },
                        {
                            text: "Hall effect/Magnetic field",

                            value: "4",
                        },
                        {
                            text: "Generic",

                            value: "5",
                        },
                    ],
                },
                A_SENSOR_TYPE: {
                    acceptReporters: true,
                    items: [
                        {
                            text: "Light/Photoresistor",

                            value: "1",
                        },
                        {
                            text: "Rain drops",

                            value: "2",
                        },
                        {
                            text: "Soil Moisture",

                            value: "3",
                        },
                        {
                            text: "Sound/Microphone",

                            value: "4",
                        },
                        {
                            text: "Generic",

                            value: "5",
                        },
                    ],
                },
                SENSOR_APIN_IN: {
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
                SENSOR_DPIN_IN: {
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
                SENSOR_TPIN_IN: {
                    acceptReporters: true,
                    items: [
                        {
                            text: "IO4",

                            value: "4",
                        },

                        {
                            text: "IO0",

                            value: "0",
                        },
                        {
                            text: "IO2",

                            value: "2",
                        },
                        {
                            text: "IO15",

                            value: "15",
                        },
                        {
                            text: "IO13",

                            value: "13",
                        },
                        {
                            text: "IO12",

                            value: "12",
                        },

                        {
                            text: "IO14",

                            value: "14",
                        },
                        {
                            text: "IO27",

                            value: "27",
                        },
                        {
                            text: "IO33",

                            value: "33",
                        },
                        {
                            text: "IO32",

                            value: "32",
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

    // These must exist or VM will crash
    DigitalSensorRead(args) {
        console.log("Digitalsensor called", args);
        return 0; // if it's a reporter block
    }

    AnalogSensorRead(args) {
        console.log("Analogsensor called", args);
        return 0; // if it's a reporter block
    }

    TouchSensorRead(args) {
        console.log("DCapacitive touch called", args);
        return 0; // if it's a reporter block
    }
    DHTSensorRead(args) {
        console.log("DHTSensorRead  called", args);
        return 0; // if it's a reporter block
    }
    DHTSensorMesure(args) {
        console.log("DHTSensorMesure  called", args);
    }
}

module.exports = SensorsExtension;
