const formatMessage = require("format-message");

class LinkExtension {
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
            id: "link",
            name: formatMessage({
                id: "link.cartegory.name",
                default: "LINK",
                description:
                    "label for LINK category in the extensions palette",
            }),

            color1: "#574f9f",
            color2: "#574f9f",

            blocks: [
                {
                    opcode: "LinkBLEname",

                    text: formatMessage({
                        id: "Link.LinkBLEname.text",
                        default: "📱Set Bluetooth name to [LINK_BLE_NAME]",
                        description:
                            "label for  LinkBLEname text in the LINK extensions palette",
                    }),

                    blockType: "command",
                    arguments: {
                        LINK_BLE_NAME: {
                            type: "string",
                            defaultValue: "Link",
                        },
                    },
                },
                {
                    opcode: "LinkBrightnessControl",

                    text: formatMessage({
                        id: "Link.LinkBrightnessControl.text",
                        default: "💡 Magic Light Control",
                        description:
                            "label for  LinkBrightnessControl text in the LINK extensions palette",
                    }),

                    blockType: "command",
                },
                "---",
                {
                    opcode: "LinkGamepadPState",
                    blockType: "Boolean",

                    text: formatMessage({
                        id: "Link.LinkGamepadPState.text",
                        default: "Is  [LINK_GP_STATE] Pressed on Gamepad",
                        description:
                            "label for  LinkGamepadPState text in the LINK extensions palette",
                    }),

                    arguments: {
                        LINK_GP_STATE: {
                            type: "string",
                            menu: "LINK_GP_STATE",
                            defaultValue: "U",
                        },
                    },
                },
                {
                    opcode: "LinkSendToTerminal",

                    text: formatMessage({
                        id: "Link.LinkSendToTerminal.text",
                        default:
                            "📱Send [LINK_TO_TERMINAL_SEND] to LINK's terminal",
                        description:
                            "label for  LinkSendToTerminal text in the LINK extensions palette",
                    }),

                    blockType: "command",
                    arguments: {
                        LINK_TO_TERMINAL_SEND: {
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
                {
                    opcode: "LinkisDFTerminal",
                    blockType: "Boolean",

                    text: formatMessage({
                        id: "Link.LinkisDFTerminal.text",
                        default:
                            "Is data from LINK's terminal same as [LINK_IDFT_CHECK]",
                        description:
                            "label for  LinkisDFTerminal text in the LINK extensions palette",
                    }),

                    arguments: {
                        LINK_IDFT_CHECK: {
                            type: "string",
                            defaultValue: "Hello",
                        },
                    },
                },

                {
                    opcode: "LinkGetDFTerminal",
                    blockType: "reporter",

                    text: formatMessage({
                        id: "Link.LinkGetDFTerminal.text",
                        default: "📱Get data from LINK's terminal",
                        description:
                            "label for  LinkGetDFTerminal text in the LINK extensions palette",
                    }),
                },
            ],
            menus: {
                LINK_GP_STATE: {
                    acceptReporters: true,
                    items: [
                        {
                            text: formatMessage({
                                id: "link.menu.upButton",
                                default: "⬆️UP Button",
                                description:
                                    "label for UP Button in the LINK extensions palette",
                            }),

                            value: "U",
                        },
                        {
                            text: formatMessage({
                                id: "link.menu.leftButton",
                                default: "⬅️Left Button",
                                description:
                                    "label for Left Button in the LINK extensions palette",
                            }),

                            value: "L",
                        },
                        {
                            text: formatMessage({
                                id: "link.menu.rightButton",
                                default: "➡️Right Button",
                                description:
                                    "label for Right Button in the LINK extensions palette",
                            }),

                            value: "R",
                        },
                        {
                            text: formatMessage({
                                id: "link.menu.downButton",
                                default: "⬇️Down Button",
                                description:
                                    "label for Down Button in the LINK extensions palette",
                            }),

                            value: "D",
                        },
                        {
                            text: formatMessage({
                                id: "link.menu.triangleButton",
                                default: "🔺Triangle Button",
                                description:
                                    "label for Triangle Button in the LINK extensions palette",
                            }),

                            value: "T",
                        },
                        {
                            text: formatMessage({
                                id: "link.menu.circleButton",
                                default: "⭕Circle Button",
                                description:
                                    "label for Circle Button in the LINK extensions palette",
                            }),

                            value: "C",
                        },
                        {
                            text: formatMessage({
                                id: "link.menu.crossButton",
                                default: "❌Cross Button",
                                description:
                                    "label for Cross Button in the LINK extensions palette",
                            }),

                            value: "X",
                        },
                        {
                            text: formatMessage({
                                id: "link.menu.squareButton",
                                default: "🟦Square Button",
                                description:
                                    "label for Square Button in the LINK extensions palette",
                            }),

                            value: "S",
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
    LinkBLEname(args) {
        console.log("BLE name set called", args);
        // optionally send over serial
    }

    LinkBrightnessControl(args) {
        console.log("LinkBrightnessControl called", args);
    }

    LinkGamepadPState(args) {
        console.log("LinkGamepadPState called", args);
        return 0; // if it's a reporter block
    }

    LinkSendToTerminal(args) {
        console.log("LinkSendToTerminal called", args);
    }
    LinkisDFTerminal(args) {
        console.log("LinkisDFTerminal called", args);
        return 0; // if it's a reporter block
    }
    LinkGetDFTerminal(args) {
        console.log("LinkGetDFTerminal called", args);
        return 0; // if it's a reporter block
    }
}

module.exports = LinkExtension;
