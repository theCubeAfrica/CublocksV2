/**
 * @license
 * Copyright 2018 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

// Former goog.module ID: Blockly.Themes.Liah

import {Theme} from '../theme.js';

const defaultBlockStyles = {
  'esp_blocks': {'colourPrimary': '20'},
  'control_blocks': {'colourPrimary': '20'},
  'oparetor_blocks': {'colourPrimary': '20'},
  'logic_blocks': {'colourPrimary': '10'}, //same as operator
  'loop_blocks': {'colourPrimary': '120'}, //same as control
  'math_blocks': {'colourPrimary': '230'}, // same as operator
  'variable_blocks': {'colourPrimary': '330'},
  'variable_dynamic_blocks': {'colourPrimary': '310'},
  'procedure_blocks': {'colourPrimary': '290'},
  'actuator_blocks': {'colourPrimary': '20'},
  'sensor_blocks': {'colourPrimary': '20'},
  'communication_blocks': {'colourPrimary': '20'},
  'link_blocks': {'colourPrimary': '20'},
  'colour_blocks': {'colourPrimary': '20'},
  'list_blocks': {'colourPrimary': '260'},
  'text_blocks': {'colourPrimary': '160'},
  'hat_blocks': {'colourPrimary': '330', 'hat': 'cap'},
};

const categoryStyles = {
  'esp_category': {'colour': '20'},
  'control_category': {'colourPrimary': '20'},
  'oparetor_category': {'colourPrimary': '20'},
  'logic_category': {'colour': '10'},// same as operator
  'loop_category': {'colour': '120'},//same as control
  'math_category': {'colour': '230'},// same as operator
  'variable_category': {'colour': '330'},
  'variable_dynamic_category': {'colour': '310'},
  'procedure_category': {'colour': '290'},
  'actuator_category': {'colourPrimary': '20'},
  'sensor_category': {'colourPrimary': '20'},
  'communication_category': {'colourPrimary': '20'},
  'link_category': {'colourPrimary': '20'},
  'colour_category': {'colour': '20'},
  'list_category': {'colour': '260'},
  'text_category': {'colour': '160'},
};

/**
 * Liah theme.
 * Contains multi-coloured border to create shadow effect.
 */
export const Liah = new Theme('liah', defaultBlockStyles, categoryStyles);
