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

// Pin variable block (for use in for-each loops)
Blockly.Blocks['pin_variable'] = {
  init: function() {
    this.appendDummyInput()
        .appendField('pin');
    this.setOutput(true, 'Number');
    this.setColour('#FF8C1A');
    this.setTooltip('Get the current pin from for-each loop');
    this.setHelpUrl('');
  }
};

// i variable block (for use in counting loops)
Blockly.Blocks['i_variable'] = {
  init: function() {
    this.appendDummyInput()
        .appendField('i');
    this.setOutput(true, 'Number');
    this.setColour('#FF8C1A');
    this.setTooltip('Get the value of variable i');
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

// List creation block (simplified)
Blockly.Blocks['custom_list_create'] = {
  init: function() {
    this.appendValueInput('ITEM0')
        .appendField('create list with');
    this.appendValueInput('ITEM1');
    this.appendValueInput('ITEM2');
    this.setOutput(true, 'Array');
    this.setColour('#745BA5');
    this.setTooltip('Create a list with items');
    this.setHelpUrl('');
    this.itemCount_ = 3;
  }
};

// Pin list creation (specialized for Christmas lights)
Blockly.Blocks['custom_pin_list'] = {
  init: function() {
    this.appendDummyInput()
        .appendField('LED pins')
        .appendField('[')
        .appendField(new Blockly.FieldTextInput('2, 4, 5, 12, 13, 14, 16, 17, 18, 19, 23'), 'PINS')
        .appendField(']');
    this.setOutput(true, 'Array');
    this.setColour('#745BA5');
    this.setTooltip('Create a list of pin numbers for LEDs');
    this.setHelpUrl('');
  }
};

// For each in list block - simplified without variable dropdown
Blockly.Blocks['custom_for_each'] = {
  init: function() {
    this.appendValueInput('LIST')
        .setCheck('Array')
        .appendField('for each pin in list');
    this.appendStatementInput('DO')
        .setCheck(null)
        .appendField('do');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour('#745BA5');
    this.setTooltip('Execute blocks for each pin in the LED list');
    this.setHelpUrl('');
  }
};

// Blink sequence block for staggered LED timing
Blockly.Blocks["blink_sequence"] = {
  init: function () {
    this.appendValueInput("PIN_LIST")
      .setCheck("Array")
      .appendField("blink pins in sequence");
    this.appendValueInput("ON_TIME")
      .setCheck("Number")
      .appendField("on for");
    this.appendValueInput("OFF_TIME")
      .setCheck("Number")
      .appendField("ms, off for");
    this.appendValueInput("DELAY")
      .setCheck("Number")
      .appendField("ms, delay between");
    this.appendDummyInput().appendField("ms");
    this.setInputsInline(true);
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setColour(330);
    this.setTooltip("Blink LEDs in sequence with individual timing");
  },
};
