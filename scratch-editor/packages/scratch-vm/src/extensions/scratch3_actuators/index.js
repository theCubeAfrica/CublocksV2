const formatMessage = require("format-message");

class ActuatorsExtension {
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
            id: "actuators",
            name: formatMessage({
                id: "actuators.cartegory.name",
                default: "Actuators",
                description:
                    "label for actuators category in the extensions palette",
            }),

            color1: "#b303a4",
            color2: "#b303a4",

            blocks: [
                {
                    opcode: "ActuatorMoveMotor",
                    text: formatMessage({
                        id: "actuators.ActuatorMoveMotor.text",
                        default:
                            "⚙ Move Motor [ACTUATOR_MOTOR_NO] in direction [ACTUATOR_MOTOR_DIR] with speed 🚀[ACTUATOR_MOTOR_SPEED]%",
                        description:
                            "label for  ActuatorMoveMotor text in the actuators extensions palette",
                    }),
                    blockType: "command",
                    arguments: {
                        ACTUATOR_MOTOR_NO: {
                            type: "string",
                            menu: "ACTUATOR_MOTOR_NO",
                            defaultValue: "1",
                        },
                        ACTUATOR_MOTOR_DIR: {
                            type: "string",
                            menu: "ACTUATOR_MOTOR_DIR",
                            defaultValue: "forward",
                        },
                        ACTUATOR_MOTOR_SPEED: {
                            type: "number",
                            defaultValue: 100,
                        },
                    },
                },
                {
                    opcode: "ActuatorStopMotor",
                    text: formatMessage({
                        id: "actuators.ActuatorStopMotor.text",
                        default: "🛑 Stop MOTOR [ACTUATOR_MOTOR_NO]",
                        description:
                            "label for  ActuatorStopMotor text in the actuators extensions palette",
                    }),

                    blockType: "command",
                    arguments: {
                        ACTUATOR_MOTOR_NO: {
                            type: "string",
                            menu: "ACTUATOR_MOTOR_NO",
                            defaultValue: "1",
                        },
                    },
                },

                {
                    opcode: "ActuatorMoveServo",

                    text: formatMessage({
                        id: "actuators.ActuatorMoveServo.text",
                        default:
                            "🦾Set Servo on [SERVO_PIN_NO] to angle [SERVO_ANGLE]°",
                        description:
                            "label for  ActuatorMoveServo text in the actuators extensions palette",
                    }),

                    blockType: "command",
                    arguments: {
                        SERVO_PIN_NO: {
                            type: "string",
                            menu: "SERVO_PIN_NO",
                            defaultValue: "2",
                        },

                        SERVO_ANGLE: {
                            type: "number",
                            defaultValue: 90,
                        },
                    },
                },
            ],
            menus: {
                ACTUATOR_MOTOR_NO: {
                    acceptReporters: true,
                    items: [
                        {
                            text: "M1",

                            value: "1",
                        },
                        {
                            text: "M2",

                            value: "2",
                        },
                        {
                            text: "M3",

                            value: "3",
                        },
                        {
                            text: "M4",

                            value: "4",
                        },
                    ],
                },
                ACTUATOR_MOTOR_DIR: {
                    acceptReporters: true,
                    items: [
                        {
                            text: formatMessage({
                                id: "actuators.menu.forward",
                                default: "Forward",
                                description:
                                    "label for Forward in the actuators extensions palette",
                            }),

                            value: "forward",
                        },
                        {
                            text: formatMessage({
                                id: "actuators.menu.reverse",
                                default: "Reverse",
                                description:
                                    "label for Reverse in the actuators extensions palette",
                            }),

                            value: "backward",
                        },
                    ],
                },

                SERVO_PIN_NO: {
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
                        {
                            text: "SER1",

                            value: "5",
                        },
                        {
                            text: "SERVO_2",

                            value: "13",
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
    ActuatorMoveMotor(args) {
        console.log("motor move called", args);
        // optionally send over serial
    }

    ActuatorStopMotor(args) {
        console.log("motor stop called", args);
    }

    ActuatorMoveServo(args) {
        console.log("servomotor called", args);
    }
}

module.exports = ActuatorsExtension;
