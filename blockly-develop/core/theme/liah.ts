/**
 * @license
 * Copyright 2018 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

// Former goog.module ID: Blockly.Themes.Liah

import {Theme} from '../theme.js';

const defaultBlockStyles = {
  'colour_blocks': {'colourPrimary': '20'},
  'list_blocks': {'colourPrimary': '260'},
  'logic_blocks': {'colourPrimary': '#1fef10'},
  'loop_blocks': {'colourPrimary': '#ffab19'},
  'math_blocks': {'colourPrimary': '#1fef10'},
  'procedure_blocks': {'colourPrimary': '#ef1065'},
  'text_blocks': {'colourPrimary': '160'},
  'variable_blocks': {'colourPrimary': '#FF8C1A'},
  'variable_dynamic_blocks': {'colourPrimary': '#FF8C1A'},
  'hat_blocks': {'colourPrimary': '330', 'hat': 'cap'},
};

const categoryStyles = {
  'colour_category': {'colour': '20'},
  'list_category': {'colour': '260'},
  'logic_category': {'colour': '10'},
  'loop_category': {'colour': '120'},
  'math_category': {'colour': '230'},
  'procedure_category': {'colour': '290'},
  'text_category': {'colour': '160'},
  'variable_category': {'colour': '330'},
  'variable_dynamic_category': {'colour': '310'},
};

/**
 * Liah theme.
 * Contains multi-coloured border to create shadow effect.
 */
export const Liah = new Theme('liah', defaultBlockStyles, categoryStyles);
