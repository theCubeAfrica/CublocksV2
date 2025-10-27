/**
 * @license
 * Copyright 2023 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/*
This toolbox contains nearly every single built-in block that Blockly offers,
in addition to the custom block 'add_text' this sample app adds.
You probably don't need every single block, and should consider either rewriting
your toolbox from scratch, or carefully choosing whether you need each block
listed here.
*/
export const toolbox = {
    kind: "categoryToolbox",
    contents: [
        {
            kind: "category",
            name: "Esp32",
            cssConfig: {
                container: "my-custom-container",
                row: "my-custom-row",
                icon: "esp32-icon",
                label: "Font-color",
            },
            contents: [
                {
                    kind: "block",
                    type: "digital_write",
                },
                {
                    kind: "block",
                    type: "set_led_pin"
                },
                {
                    kind: "block",
                    type: "led_on"
                },
                {
                    kind: "block",
                    type: "led_off"
                },
                {
                    kind: "block",
                    type: "analog_write",
                },
                {
                    kind: "block",
                    type: "digital_read",
                },
                {
                    kind: "block",
                    type: "analog_read",
                },
            ],
        },
        {
            kind: "category",
            name: "Controls",
            cssConfig: {
                container: "my-custom-container",
                row: "my-custom-row",
                icon: "control-icon",
                label: "Font-color",
            },
            contents: [
                {
                    kind: "block",
                    type: "delay",
                },
                {
                    kind: "block",
                    type: "controls_repeat_ext",
                    inputs: {
                        TIMES: {
                            shadow: {
                                type: "math_number",
                                fields: {
                                    NUM: 10,
                                },
                            },
                        },
                    },
                },

                {
                    kind: "block",
                    type: "forever_block",
                },
                {
                    kind: "block",
                    type: "controls_whileUntil",
                },
                {
                    kind: "block",
                    type: "controls_for",
                    inputs: {
                        FROM: {
                            shadow: {
                                type: "math_number",
                                fields: {
                                    NUM: 1,
                                },
                            },
                        },
                        TO: {
                            shadow: {
                                type: "math_number",
                                fields: {
                                    NUM: 10,
                                },
                            },
                        },
                        BY: {
                            shadow: {
                                type: "math_number",
                                fields: {
                                    NUM: 1,
                                },
                            },
                        },
                    },
                },
                {
                    kind: "block",
                    type: "controls_forEach",
                },
                {
                    kind: "block",
                    type: "controls_flow_statements",
                },
                {
                    kind: "block",
                    type: "controls_if",
                },
            ],
        },
        {
            kind: "category",
            name: "Operator",
            cssConfig: {
                container: "my-custom-container",
                row: "my-custom-row",
                icon: "operator-icon",
                label: "Font-color",
            },
            contents: [
                {
                    kind: "block",
                    type: "math_number",
                    fields: {
                        NUM: 123,
                    },
                },
                {
                    kind: "block",
                    type: "math_arithmetic",
                    inputs: {
                        A: {
                            shadow: {
                                type: "math_number",
                                fields: {
                                    NUM: 1,
                                },
                            },
                        },
                        B: {
                            shadow: {
                                type: "math_number",
                                fields: {
                                    NUM: 1,
                                },
                            },
                        },
                    },
                },
                {
                    kind: "block",
                    type: "logic_compare",
                },
                {
                    kind: "block",
                    type: "logic_operation",
                },
                {
                    kind: "block",
                    type: "logic_negate",
                },
                {
                    kind: "block",
                    type: "logic_boolean",
                },
                {
                    kind: "block",
                    type: "logic_null",
                },
                {
                    kind: "block",
                    type: "logic_ternary",
                },
                {
                    kind: "block",
                    type: "math_single",
                    inputs: {
                        NUM: {
                            shadow: {
                                type: "math_number",
                                fields: {
                                    NUM: 9,
                                },
                            },
                        },
                    },
                },
                {
                    kind: "block",
                    type: "math_trig",
                    inputs: {
                        NUM: {
                            shadow: {
                                type: "math_number",
                                fields: {
                                    NUM: 45,
                                },
                            },
                        },
                    },
                },
                {
                    kind: "block",
                    type: "math_constant",
                },
                {
                    kind: "block",
                    type: "math_number_property",
                    inputs: {
                        NUMBER_TO_CHECK: {
                            shadow: {
                                type: "math_number",
                                fields: {
                                    NUM: 0,
                                },
                            },
                        },
                    },
                },
                {
                    kind: "block",
                    type: "math_round",
                    fields: {
                        OP: "ROUND",
                    },
                    inputs: {
                        NUM: {
                            shadow: {
                                type: "math_number",
                                fields: {
                                    NUM: 3.1,
                                },
                            },
                        },
                    },
                },
                {
                    kind: "block",
                    type: "math_on_list",
                    fields: {
                        OP: "SUM",
                    },
                },
                {
                    kind: "block",
                    type: "math_modulo",
                    inputs: {
                        DIVIDEND: {
                            shadow: {
                                type: "math_number",
                                fields: {
                                    NUM: 64,
                                },
                            },
                        },
                        DIVISOR: {
                            shadow: {
                                type: "math_number",
                                fields: {
                                    NUM: 10,
                                },
                            },
                        },
                    },
                },
                {
                    kind: "block",
                    type: "math_constrain",
                    inputs: {
                        VALUE: {
                            shadow: {
                                type: "math_number",
                                fields: {
                                    NUM: 50,
                                },
                            },
                        },
                        LOW: {
                            shadow: {
                                type: "math_number",
                                fields: {
                                    NUM: 1,
                                },
                            },
                        },
                        HIGH: {
                            shadow: {
                                type: "math_number",
                                fields: {
                                    NUM: 100,
                                },
                            },
                        },
                    },
                },
                {
                    kind: "block",
                    type: "math_random_int",
                    inputs: {
                        FROM: {
                            shadow: {
                                type: "math_number",
                                fields: {
                                    NUM: 1,
                                },
                            },
                        },
                        TO: {
                            shadow: {
                                type: "math_number",
                                fields: {
                                    NUM: 100,
                                },
                            },
                        },
                    },
                },
                {
                    kind: "block",
                    type: "math_random_float",
                },
                {
                    kind: "block",
                    type: "math_atan2",
                    inputs: {
                        X: {
                            shadow: {
                                type: "math_number",
                                fields: {
                                    NUM: 1,
                                },
                            },
                        },
                        Y: {
                            shadow: {
                                type: "math_number",
                                fields: {
                                    NUM: 1,
                                },
                            },
                        },
                    },
                },
            ],
        },
        {
            kind: "category",
            name: "Variables",
            cssConfig: {
                container: "my-custom-container",
                row: "my-custom-row",
                icon: "variable-icon",
                label: "Font-color",
            },
            custom: "VARIABLE",
        },
        {
            kind: "category",
            name: "Functions",
            cssConfig: {
                container: "my-custom-container",
                row: "my-custom-row",
                icon: "function-icon",
                label: "Font-color",
            },
            custom: "PROCEDURE",
        },
        {
            kind: "category",
            name: "Actuators",
            cssConfig: {
                container: "my-custom-container",
                row: "my-custom-row",
                icon: "actuators-icon",
                label: "Font-color",
            },
            contents: [
                {
                    kind: "block",
                    type: "run_motor",
                },
                {
                    kind: "block",
                    type: "stop_motor",
                },
                {
                    kind: "block",
                    type: "setting_our_servo",
                },
            ],
        },
        {
            kind: "category",
            name: "Sensors",
            cssConfig: {
                container: "my-custom-container",
                row: "my-custom-row",
                icon: "sensors-icon",
                label: "Font-color",
            },
            contents: [
                {
                    kind: "block",
                    type: "digital_sensor",
                },
                {
                    kind: "block",
                    type: "analog_sensor",
                },
                {
                    kind: "block",
                    type: "touch_sensor",
                },
            ],
        },
        {
            kind: "category",
            name: "Comms",
            cssConfig: {
                container: "my-custom-container",
                row: "my-custom-row",
                icon: "comms-icon",
                label: "Font-color",
            },
            contents: [
                {
                    kind: "block",
                    type: "init_serial",
                },
                {
                    kind: "block",
                    type: "serial_write",
                },
                {
                    kind: "block",
                    type: "serial_check",
                },
                {
                    kind: "block",
                    type: "serial_read",
                },
                {
                    kind: "block",
                    type: "serial_input_equals",
                },
                {
                    kind: "block",
                    type: "serial_input_text",
                },
            ],
        },
        {
            kind: "category",
            name: "Link",
            cssConfig: {
                container: "my-custom-container",
                row: "my-custom-row",
                icon: "link-icon",
                label: "Font-color",
            },
            contents: [
                {
                    kind: "block",
                    type: "ble_name",
                },
                {
                    kind: "block",
                    type: "brightness_control",
                },
                {
                    kind: "block",
                    type: "gamepad_control",
                },
                {
                    kind: "block",
                    type: "send_to_terminal",
                },
                {
                    kind: "block",
                    type: "terminal_input_equals",
                },
                {
                    kind: "block",
                    type: "get_data_from_terminal",
                },
            ],
        },
        {
            kind: "sep",
        },
    ],
};
