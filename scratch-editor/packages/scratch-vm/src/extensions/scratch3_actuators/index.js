
const formatMessage = require('format-message');

//  formatMessage({
//                     id: 'microbit.gesturesMenu.moved',
//                     default: 'moved',
//                     description: 'label for moved gesture in gesture picker for micro:bit extension'
//                 })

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
            name: "Actuators",

            color1: "#b303a4",
            color2: "#b303a4",

            blocks: [
                {
                    opcode: "ActuatorMoveMotor",
                    text: "⚙ Move Motor [ACTUATOR_MOTOR_NO] in direction [ACTUATOR_MOTOR_DIR] with speed🚀[ACTUATOR_MOTOR_SPEED]%",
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
                    text: "🛑 Stop MOTOR [ACTUATOR_MOTOR_NO]",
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
                    text: "🦾Set Servo on [SERVO_PIN_NO] to angle [SERVO_ANGLE]°",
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
                            text: "Forward",

                            value: "forward",
                        },
                        {
                            text: "Reverse",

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
