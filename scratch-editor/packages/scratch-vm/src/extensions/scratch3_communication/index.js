const formatMessage = require("format-message");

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
            name: formatMessage({
                id: "communication.cartegory.name",
                default: "Communication",
                description:
                    "label for communication category in the extensions palette",
            }),

            color1: "#ff6b3d",
            color2: "#ff6b3d",

            blocks: [
                {
                    opcode: "CommunicationSrialInit",

                    text: formatMessage({
                        id: "communication.CommunicationSrialInit.text",
                        default:
                            "Set Serial[CS_PORT_NO] baudrate to [BAUD_RATE] use Pin [CS_PORT_TX]as TX and Pin[CS_PORT_RX] as RX",
                        description:
                            "label for  CommunicationSrialInit text in the communication extensions palette",
                    }),

                    blockType: "command",
                    arguments: {
                        CS_PORT_NO: {
                            type: "string",
                            menu: "CS_PORT_NO",
                            defaultValue: "1",
                        },
                        BAUD_RATE: {
                            type: "string",
                            menu: "BAUD_RATE",
                            defaultValue: "115200",
                        },
                        CS_PORT_TX: {
                            type: "string",
                            menu: "CS_PORT_TX",
                            defaultValue: "2",
                        },
                        CS_PORT_RX: {
                            type: "string",
                            menu: "CS_PORT_RX",
                            defaultValue: "4",
                        },
                    },
                },
                {
                    opcode: "CommunicationSrialSend",

                    text: formatMessage({
                        id: "communication.CommunicationSrialSend.text",
                        default: "Write [CS_SEND_DATA] on Serial [CS_PORT_NO]",
                        description:
                            "label for  CommunicationSrialSend text in the communication extensions palette",
                    }),

                    blockType: "command",
                    arguments: {
                        CS_PORT_NO: {
                            type: "string",
                            menu: "CS_PORT_NO",
                            defaultValue: "1",
                        },
                        CS_SEND_DATA: {
                            type: "string",
                            defaultValue: formatMessage({
                                id: "communication.CommunicationTerminalPrint.defaultValue",
                                default: "Hello",
                                description:
                                    "label for default value in the communication extensions palette",
                            }),
                        },
                    },
                },

                "---",
                {
                    opcode: "CommunicationSCDAvalability",
                    blockType: "Boolean",

                    text: formatMessage({
                        id: "communication.CommunicationSCDAvalability.text",
                        default: "Is data available on serial [CS_PORT_NO]",
                        description:
                            "label for  CommunicationSCDAvalability text in the communication extensions palette",
                    }),

                    arguments: {
                        CS_PORT_NO: {
                            type: "number",
                            menu: "CS_PORT_NO",
                            defaultValue: 1,
                        },
                    },
                },
                {
                    opcode: "CommunicationSRD",
                    blockType: "reporter",

                    text: formatMessage({
                        id: "communication.CommunicationSRD.text",
                        default: "Read data from Serial [CS_PORT_NO]",
                        description:
                            "label for  CommunicationSRD text in the communication extensions palette",
                    }),

                    arguments: {
                        CS_PORT_NO: {
                            type: "string",
                            menu: "CS_PORT_NO",
                            defaultValue: 1,
                        },
                    },
                },
                {
                    opcode: "CommunicationSRCDR",
                    blockType: "Boolean",

                    text: formatMessage({
                        id: "communication.CommunicationSRCDR.text",
                        default:
                            "Is data serial [CS_PORT_NO] equals to [CS_DATA_TO_COMPARE]",
                        description:
                            "label for  CommunicationSRCDR text in the communication extensions palette",
                    }),

                    arguments: {
                        CS_PORT_NO: {
                            type: "number",
                            menu: "CS_PORT_NO",
                            defaultValue: 1,
                        },
                        CS_DATA_TO_COMPARE: {
                            type: "string",

                            defaultValue: formatMessage({
                                id: "communication.CommunicationSRCDR.defaultValue",
                                default: "Hello",
                                description:
                                    "label for default value in the communication extensions palette",
                            }),
                        },
                    },
                },
                "---",
                {
                    opcode: "CommunicationTerminalPrint",

                    text: formatMessage({
                        id: "communication.CommunicationTerminalPrint.text",
                        default: "Print [CS_PRINT_DATA] on Terminal",
                        description:
                            "label for  CommunicationTerminalPrint text in the communication extensions palette",
                    }),

                    blockType: "command",
                    arguments: {
                        CS_PRINT_DATA: {
                            type: "string",
                            defaultValue: formatMessage({
                                id: "communication.CommunicationTerminalPrint.defaultValue",
                                default: "Hello",
                                description:
                                    "label for default value in the communication extensions palette",
                            }),
                        },
                    },
                },
            ],
            menus: {
                CS_PORT_TX: {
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

                            value: "14",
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
                CS_PORT_RX: {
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
                CS_PORT_NO: {
                    acceptReporters: true,
                    items: [
                        {
                            text: "0",

                            value: "0",
                        },
                        {
                            text: "1",

                            value: "1",
                        },
                        {
                            text: "2",

                            value: "2",
                        },
                    ],
                },
                BAUD_RATE: {
                    acceptReporters: true,
                    items: [
                        {
                            text: "9600",

                            value: "9600",
                        },

                        {
                            text: "19200",

                            value: "19200",
                        },
                        {
                            text: "38400",

                            value: "38400",
                        },
                        {
                            text: "57600",

                            value: "57600",
                        },
                        {
                            text: "74880",

                            value: "74880",
                        },
                        {
                            text: "115200",

                            value: "115200",
                        },

                        {
                            text: "25000",

                            value: "25000",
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
    CommunicationSrialInit(args) {
        console.log("CommunicationSrialInit called", args);
        // optionally send over serial
    }

    CommunicationSrialSend(args) {
        console.log("CommunicationSrialSend called", args);
    }

    CommunicationSCDAvalability(args) {
        console.log("CommunicationSCDAvalability called", args);
        return 0; // if it's a reporter block
    }

    CommunicationSRD(args) {
        console.log("CommunicationSRD called", args);
        return 0; // if it's a reporter block
    }

    CommunicationSRCDR(args) {
        console.log("CommunicationSRCDR called", args);
        return 0; // if it's a reporter block
    }
    CommunicationTerminalPrint(args) {
        console.log("CommunicationTerminalPrint called", args);
    }
}

module.exports = CommunicationExtension;
