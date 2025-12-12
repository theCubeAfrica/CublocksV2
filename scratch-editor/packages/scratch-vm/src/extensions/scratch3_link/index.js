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
            name: "LINK",

            color1: "#574f9f",
            color2: "#574f9f",

            blocks: [
                {
                    opcode: "LinkBLEname",
                    text: "📱Set Bluetooth name to [LINK_BLE_NAME]",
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
                    text: "💡 Magic Light Control",
                    blockType: "command",
                },
                "---",
                {
                    opcode: "LinkGamepadPState",
                    blockType: "Boolean",
                    text: "Is  [LINK_GP_STATE] Pressed on Gamepad",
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
                    text: "Send [LINK_TO_TERMINAL_SEND] to LINK's terminal",
                    blockType: "command",
                    arguments: {
                        LINK_TO_TERMINAL_SEND: {
                            type: "string",
                            defaultValue: "Hello",
                        },
                    },
                },
                {
                    opcode: "LinkisDFTerminal",
                    blockType: "Boolean",
                    text: "Is data from LINK's terminal same as [LINK_IDFT_CHECK]",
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
                    text: "Get data from LINK's terminal",
                },
            ],
            menus: {
                LINK_GP_STATE: {
                    acceptReporters: true,
                    items: [
                        {
                            text: "⬆️UP Button",

                            value: "U",
                        },
                        {
                            text: "⬅️Left Button",

                            value: "L",
                        },
                        {
                            text: "➡️Right Button",

                            value: "R",
                        },
                        {
                            text: "⬇️Down Button",

                            value: "D",
                        },
                        {
                            text: "🔺Triangle Button",

                            value: "T",
                        },
                        {
                            text: "⭕Circle Button",

                            value: "C",
                        },
                        {
                            text: "❌Cross",

                            value: "X",
                        },
                        {
                            text: "🟦Square",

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
    LinkSendToTerminal;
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
