import * as Blockly from 'blockly/core';

// Variable getter block
Blockly.Blocks['custom_variable_get'] = {
  init: function() {
    this.appendDummyInput()
        .appendField(new Blockly.FieldTextInput('variable'), 'VAR');
    this.setOutput(true, null);
    this.setColour('#FF8C1A');
    this.setTooltip('Get the value of a variable');
    this.setHelpUrl('');
  }
};

// Variable setter block
Blockly.Blocks['custom_variable_set'] = {
  init: function() {
    this.appendValueInput('VALUE')
        .appendField('set')
        .appendField(new Blockly.FieldTextInput('variable'), 'VAR')
        .appendField('to');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour('#FF8C1A');
    this.setTooltip('Set the value of a variable');
    this.setHelpUrl('');
  }
};

// Variable change block (increment/decrement)
Blockly.Blocks['custom_variable_change'] = {
  init: function() {
    this.appendValueInput('DELTA')
        .setCheck('Number')
        .appendField('change')
        .appendField(new Blockly.FieldTextInput('variable'), 'VAR')
        .appendField('by');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour('#FF8C1A');
    this.setTooltip('Change variable by a number');
    this.setHelpUrl('');
  }
};
