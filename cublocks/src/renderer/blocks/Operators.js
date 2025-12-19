import * as Blockly from 'blockly/core';

// Number input block
Blockly.Blocks['custom_number'] = {
  init: function() {
    this.appendDummyInput()
        .appendField(new Blockly.FieldNumber(0), 'NUM');
    this.setOutput(true, 'Number');
    this.setColour('#59C059');
    this.setTooltip('A number value');
    this.setHelpUrl('');
  }
};

// Math arithmetic operations
Blockly.Blocks['custom_math_arithmetic'] = {
  init: function() {
    this.appendValueInput('A')
        .setCheck('Number');
    this.appendDummyInput()
        .appendField(new Blockly.FieldDropdown([
          ['+', 'ADD'],
          ['-', 'SUBTRACT'],
          ['×', 'MULTIPLY'],
          ['÷', 'DIVIDE']
        ]), 'OP');
    this.appendValueInput('B')
        .setCheck('Number');
    this.setInputsInline(true);
    this.setOutput(true, 'Number');
    this.setColour('#59C059');
    this.setTooltip('Perform arithmetic operations');
    this.setHelpUrl('');
  }
};

// Comparison operators
Blockly.Blocks['custom_logic_compare'] = {
  init: function() {
    this.appendValueInput('A');
    this.appendDummyInput()
        .appendField(new Blockly.FieldDropdown([
          ['=', 'EQ'],
          ['≠', 'NEQ'],
          ['<', 'LT'],
          ['≤', 'LTE'],
          ['>', 'GT'],
          ['≥', 'GTE']
        ]), 'OP');
    this.appendValueInput('B');
    this.setInputsInline(true);
    this.setOutput(true, 'Boolean');
    this.setColour('#5CB1D6');
    this.setTooltip('Compare two values');
    this.setHelpUrl('');
  }
};

// Logical AND/OR
Blockly.Blocks['custom_logic_operation'] = {
  init: function() {
    this.appendValueInput('A')
        .setCheck('Boolean');
    this.appendDummyInput()
        .appendField(new Blockly.FieldDropdown([
          ['and', 'AND'],
          ['or', 'OR']
        ]), 'OP');
    this.appendValueInput('B')
        .setCheck('Boolean');
    this.setInputsInline(true);
    this.setOutput(true, 'Boolean');
    this.setColour('#5CB1D6');
    this.setTooltip('Logical AND or OR operation');
    this.setHelpUrl('');
  }
};

// Logical NOT
Blockly.Blocks['custom_logic_not'] = {
  init: function() {
    this.appendValueInput('BOOL')
        .setCheck('Boolean')
        .appendField('not');
    this.setOutput(true, 'Boolean');
    this.setColour('#5CB1D6');
    this.setTooltip('Returns the opposite of the input');
    this.setHelpUrl('');
  }
};

// Boolean values (True/False)
Blockly.Blocks['custom_logic_boolean'] = {
  init: function() {
    this.appendDummyInput()
        .appendField(new Blockly.FieldDropdown([
          ['True', 'TRUE'],
          ['False', 'FALSE']
        ]), 'BOOL');
    this.setOutput(true, 'Boolean');
    this.setColour('#5CB1D6');
    this.setTooltip('Boolean value true or false');
    this.setHelpUrl('');
  }
};

// Math modulo
Blockly.Blocks['custom_math_modulo'] = {
  init: function() {
    this.appendValueInput('DIVIDEND')
        .setCheck('Number')
        .appendField('remainder of');
    this.appendValueInput('DIVISOR')
        .setCheck('Number')
        .appendField('÷');
    this.setInputsInline(true);
    this.setOutput(true, 'Number');
    this.setColour('#59C059');
    this.setTooltip('Return remainder from division');
    this.setHelpUrl('');
  }
};

// Random integer
Blockly.Blocks['custom_math_random_int'] = {
  init: function() {
    this.appendValueInput('FROM')
        .setCheck('Number')
        .appendField('random integer from');
    this.appendValueInput('TO')
        .setCheck('Number')
        .appendField('to');
    this.setInputsInline(true);
    this.setOutput(true, 'Number');
    this.setColour('#59C059');
    this.setTooltip('Generate random integer between two values');
    this.setHelpUrl('');
  }
};

// Random bit (0 or 1)
Blockly.Blocks['custom_math_random_bit'] = {
  init: function() {
    this.appendDummyInput()
        .appendField('random bit (0 or 1)');
    this.setOutput(true, 'Number');
    this.setColour('#59C059');
    this.setTooltip('Generate random bit - returns 0 or 1');
    this.setHelpUrl('');
  }
};

// Math round
Blockly.Blocks['custom_math_round'] = {
  init: function() {
    this.appendValueInput('NUM')
        .setCheck('Number')
        .appendField(new Blockly.FieldDropdown([
          ['round', 'ROUND'],
          ['round up', 'ROUNDUP'],
          ['round down', 'ROUNDDOWN']
        ]), 'OP');
    this.setOutput(true, 'Number');
    this.setColour('#59C059');
    this.setTooltip('Round a number');
    this.setHelpUrl('');
  }
};
