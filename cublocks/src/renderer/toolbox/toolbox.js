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

import { t, getCurrentLocale } from "../i18n/roboticsTranslations";

export const getToolbox = (locale) => {
    const currentLocale = locale || getCurrentLocale();
    
    return {
        kind: "categoryToolbox",
        contents: [
            {
                kind: "category",
                name: t('category.esp32', currentLocale),
                cssConfig: {
                    container: "my-custom-container",
                    row: "my-custom-row",
                    icon: "esp32-icon",
                    label: "Font-color",
                },
                contents: [
                  { kind: "block", type: "digital_write" },
                  { kind: "block", type: "digital_write_variable" },
                  { kind: "block", type: "digital_read" },
                  { kind: "block", type: "analog_write" },
                  { kind: "block", type: "analog_read" },
                  { kind: "block", type: "set_led_pin" },
                  { kind: "block", type: "led_on" },
                  { kind: "block", type: "led_off" },
                ]
            },
            {
                kind: "category",
                name: t('category.controls', currentLocale),
                cssConfig: {
                    container: "my-custom-container",
                    row: "my-custom-row",
                    icon: "control-icon",
                    label: "Font-color",
                },
                contents: [
                  { kind: "block", type: "delay" },
                  { kind: "block", type: "delay_ms" },
                  { kind: "block", type: "random_delay" },
                  { kind: "block", type: "forever_block" },
                  { kind: "block", type: "controls_repeat_ext" },
                  { kind: "block", type: "controls_whileUntil" },
                  { kind: "block", type: "controls_for" },
              { kind: "block", type: "controls_forEach" },
              { kind: "block", type: "controls_flow_statements" },
              { kind: "block", type: "controls_if" }
            ]
        },
        {
            kind: "category",
            name: t('category.operators', currentLocale),
            cssConfig: {
                container: "my-custom-container",
                row: "my-custom-row",
                icon: "operator-icon",
                label: "Font-color",
            },
            contents: [
                {
                    kind: "block",
                    type: "custom_number",
                },
                {
                    kind: "block",
                    type: "custom_math_arithmetic",
                    fields: {
                        OP: 'ADD',
                    },
                },
                {
                    kind: "block",
                    type: "custom_logic_compare",
                    fields: {
                        OP: 'EQ',
                    },
                },
                {
                    kind: "block",
                    type: "custom_logic_operation",
                    fields: {
                        OP: 'AND',
                    },
                },
                {
                    kind: "block",
                    type: "custom_logic_not",
                },
                {
                    kind: "block",
                    type: "custom_logic_boolean",
                    fields: {
                        BOOL: 'TRUE',
                    },
                },
                {
                    kind: "block",
                    type: "custom_math_modulo",
                },
                {
                    kind: "block",
                    type: "custom_math_random_int",
                },
                {
                    kind: "block",
                    type: "custom_math_random_bit",
                },
                {
                    kind: "block",
                    type: "custom_math_round",
                    fields: {
                        OP: 'ROUND',
                    },
                },
            ],
        },
        {
            kind: "category",
            name: t('category.variables', currentLocale),
            cssConfig: {
                container: "my-custom-container",
                row: "my-custom-row",
                icon: "variable-icon",
                label: "Font-color",
            },
            contents: [
                {
                    kind: "block",
                    type: "custom_variable_set",
                },
                {
                    kind: "block",
                    type: "custom_variable_change",
                },
                {
                    kind: "block",
                    type: "custom_variable_get",
                },
                {
                    kind: "block",
                    type: "pin_variable",
                },
                {
                    kind: "block",
                    type: "i_variable",
                },
                {
                    kind: "block",
                    type: "custom_pin_list",
                },
                {
                    kind: "block",
                    type: "custom_list_create",
                },
                {
                    kind: "block",
                    type: "custom_for_each",
                },                {
                    kind: "block",
                    type: "custom_pin_list",
                },
                {
                    kind: "block",
                    type: "blink_sequence",
                },
                {
                    kind: "block",
                    type: "custom_list_create",
                },
                {
                    kind: "block",
                    type: "custom_for_each",
                },
            ],
        },
        {
            kind: "category",
            name: t('category.functions', currentLocale),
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
        name: t('category.actuators', currentLocale),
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
        name: t('category.communication', currentLocale),
        cssConfig: {
            container: "my-custom-container",
            row: "my-custom-row",
            icon: "comms-icon",
            label: "Font-color",
        },
        contents: [
            {
                kind: "block",
                type: "print_text",
            },
            {
                kind: "block",
                type: "say",
            },
            {
                kind: "block",
                type: "print_variable",
            },
            {
                kind: "block",
                type: "print_formatted",
            },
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
                type:"wifi"
            },
            {
                kind: "block",
                type:"sender_mac"
            },
            {
                kind: "block",
                type:"receiver_mac"
            },
            {
                kind: "block",
                type:"espnow_morse_start"
            },
            {
                kind: "block",
                type:"morse_key_indicator"
            },
            {
                kind: "block",
                type:"gateway_ip"
            },
            {
                kind: "block",
                type:"gateway_start"
            },
            {
                kind: "block",
                type:"gateway_ip_config"
            }
            // {
            //     kind: "block",
            //     type: "serial_input_text",
            // },
        ],
    },
    
// link-category-config.js
// Toolbox category config for Link blocks (JSON-style snippet).
// Insert this category object into your toolbox configuration array.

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
    {
      kind: "category",
      name: t('category.modules', currentLocale),
      cssConfig: {
        container: "my-custom-container",
        row: "my-custom-row",
        icon: "esp32-icon",
        label: "Font-color"
      },
      contents: [
        { "kind": "block", "type": "init_dfplayer" },
        { "kind": "block", "type": "set_volume" },
        { "kind": "block", "type": "play_track_number" },

        { "kind": "block", "type": "mpu9250" },

        { "kind": "block", "type": "ultrasonic_bottom" },
        { "kind": "block", "type": "ultrasonic_on_top" },

        { "kind": "block", "type": "dht_on_wifi" },
        { "kind": "block", "type": "dht_sensor" },

        { "kind": "block", "type": "middle_motor" },
        { "kind": "block", "type": "main_motors" },

        { "kind": "block", "type": "send_motor_data" },
        { "kind": "block", "type": "send_top_data" },
        { "kind": "block", "type": "send_bottom_data" },

        { "kind": "block", "type": "serial_begin" }, 
        { "kind": "block", "type": "serial_write" },
        { "kind": "block", "type": "digital_sensor"},
        { "kind": "block", "type": "analog_sensor" },
        { kind: "block", type: "touch_sensor" },
      ]
    }
    ],
    };
};

// Legacy export for backward compatibility
export const toolbox = getToolbox();

