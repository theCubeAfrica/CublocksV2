/**
 * @license
 * Copyright 2018 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
// Former goog.module ID: Blockly.Themes.Liah
import { Theme } from '../theme.js';
/* ------------------------------------------------------------------ */
/*  HEX Colour palette – modern, vibrant, accessible                  */
/* ------------------------------------------------------------------ */
const COLOR = {
    ESP: '#066066', // Red (ESP32, actuators, sensors)
    CONTROL: '#ffab19', //
    OPERATOR: '#59C059', //
    LOGIC: '#59C059', // Same as oparator
    LOOP: '#ffab19', // Teal
    MATH: '#59C059', // same as oparator
    VARIABLE: '#FF8C1A', // Purple
    VARIABLE_DYNAMIC: '#ff8c1a', // Light purple
    PROCEDURE: '#FF6680', // Orange
    ACTUATOR: '#b04ba8', // Red
    SENSOR: '#4C97FF', // Red
    COMMUNICATION: '#ff6b3d', // Red
    LINK: '#574f9f', // Red
    COLOUR: '#e63946', // Red
    LIST: '#06d6a0', // Green
    TEXT: '#457b9d', // Blue
};
/* ------------------------------------------------------------------ */
/*  Block styles – using hex directly (no hue conversion)             */
/* ------------------------------------------------------------------ */
const defaultBlockStyles = {
    esp_blocks: { colourPrimary: COLOR.ESP },
    control_blocks: { colourPrimary: COLOR.CONTROL },
    operator_blocks: { colourPrimary: COLOR.OPERATOR },
    logic_blocks: { colourPrimary: COLOR.LOGIC },
    loop_blocks: { colourPrimary: COLOR.LOOP },
    math_blocks: { colourPrimary: COLOR.MATH },
    variable_blocks: { colourPrimary: COLOR.VARIABLE },
    variable_dynamic_blocks: { colourPrimary: COLOR.VARIABLE_DYNAMIC },
    procedure_blocks: { colourPrimary: COLOR.PROCEDURE },
    actuator_blocks: { colourPrimary: COLOR.ACTUATOR },
    sensor_blocks: { colourPrimary: COLOR.SENSOR },
    communication_blocks: { colourPrimary: COLOR.COMMUNICATION },
    link_blocks: { colourPrimary: COLOR.LINK },
    colour_blocks: { colourPrimary: COLOR.COLOUR },
    list_blocks: { colourPrimary: COLOR.LIST },
    text_blocks: { colourPrimary: COLOR.TEXT },
    hat_blocks: { colourPrimary: COLOR.VARIABLE, hat: 'cap' },
};
/* ------------------------------------------------------------------ */
/*  Category (toolbox) styles – use `colour` field with hex           */
/* ------------------------------------------------------------------ */
const categoryStyles = {
    esp_category: { colour: COLOR.ESP },
    control_category: { colour: COLOR.CONTROL },
    operator_category: { colour: COLOR.OPERATOR },
    logic_category: { colour: COLOR.LOGIC },
    loop_category: { colour: COLOR.LOOP },
    math_category: { colour: COLOR.MATH },
    variable_category: { colour: COLOR.VARIABLE },
    variable_dynamic_category: { colour: COLOR.VARIABLE_DYNAMIC },
    procedure_category: { colour: COLOR.PROCEDURE },
    actuator_category: { colour: COLOR.ACTUATOR },
    sensor_category: { colour: COLOR.SENSOR },
    communication_category: { colour: COLOR.COMMUNICATION },
    link_category: { colour: COLOR.LINK },
    colour_category: { colour: COLOR.COLOUR },
    list_category: { colour: COLOR.LIST },
    text_category: { colour: COLOR.TEXT },
};
/**
 * Liah theme – now with full hex color control
 */
export const Liah = new Theme('liah', defaultBlockStyles, categoryStyles);
//# sourceMappingURL=liah.js.map