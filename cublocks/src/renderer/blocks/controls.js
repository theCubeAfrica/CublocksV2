import * as Blockly from "blockly/core";

// ----------------- Delay Block -----------------
Blockly.Blocks["delay"] = {
  init: function () {
    this.appendDummyInput()
      .appendField("Wait")
      .appendField(new Blockly.FieldNumber(1, 0, 1000, 1), "NAME")
      .appendField("seconds");
    this.setInputsInline(true);
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setStyle("control_blocks");
    this.setTooltip("Pause for specified seconds");
  }
};

// ----------------- Millisecond Delay Block -----------------
Blockly.Blocks["delay_ms"] = {
  init: function () {
    this.appendDummyInput()
      .appendField("Wait")
      .appendField(new Blockly.FieldNumber(100, 0, 10000, 1), "MS")
      .appendField("milliseconds");
    this.setInputsInline(true);
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setStyle("control_blocks");
    this.setTooltip("Pause for specified milliseconds");
  }
};

// ----------------- Random Delay Block -----------------
Blockly.Blocks["random_delay"] = {
  init: function () {
    this.appendValueInput("MIN")
      .setCheck("Number")
      .appendField("wait random");
    this.appendValueInput("MAX")
      .setCheck("Number")
      .appendField("to");
    this.appendDummyInput().appendField("milliseconds");
    this.setInputsInline(true);
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setStyle("control_blocks");
    this.setTooltip("Wait for a random time between min and max milliseconds");
  }
};

// ----------------- Forever Block -----------------
Blockly.Blocks["forever_block"] = {
  init: function () {
    this.appendStatementInput("DO").appendField("Repeat forever");
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setStyle("control_blocks");
    this.setTooltip("Run the blocks inside forever loop");
  },
};

// ----------------- Repeat (n times) -----------------
Blockly.Blocks["controls_repeat_ext"] = {
  init: function () {
    this.appendValueInput("TIMES")
      .setCheck("Number")
      .appendField("repeat");
    this.appendDummyInput()
      .appendField("times");
    this.appendStatementInput("DO").setCheck(null).appendField("do");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    if (this.setStyle) {
      this.setStyle("control_blocks");
    } else {
      this.setColour(120);
    }
    this.setTooltip("Repeat the enclosed blocks a number of times");
  }
};

// ----------------- While / Until -----------------
Blockly.Blocks["controls_whileUntil"] = {
  init: function () {
    this.appendValueInput("BOOL")
      .setCheck("Boolean")
      .appendField(new Blockly.FieldDropdown([["while","WHILE"], ["until","UNTIL"]]), "MODE");
    this.appendStatementInput("DO").setCheck(null).appendField("do");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    if (this.setStyle) {
      this.setStyle("control_blocks");
    } else {
      this.setColour(120);
    }
    this.setTooltip("Repeat while condition is true (or until it becomes true)");
  }
};

// ----------------- For (from, to, by) -----------------
Blockly.Blocks["controls_for"] = {
  init: function () {
    this.appendDummyInput()
      .appendField("for")
      .appendField(new Blockly.FieldVariable("i"), "VAR")
      .appendField("from");
    this.appendValueInput("FROM").setCheck("Number");
    this.appendDummyInput().appendField("to");
    this.appendValueInput("TO").setCheck("Number");
    this.appendDummyInput().appendField("by");
    this.appendValueInput("BY").setCheck("Number");
    this.appendStatementInput("DO").setCheck(null).appendField("");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    if (this.setStyle) {
      this.setStyle("control_blocks");
    } else {
      this.setColour(120);
    }
    this.setTooltip("For loop with start, end and step");
  }
};

// ----------------- For Each -----------------
Blockly.Blocks["controls_forEach"] = {
  init: function () {
    this.appendDummyInput()
      .appendField("for each")
      .appendField(new Blockly.FieldVariable("item"), "VAR")
      .appendField("in");
    this.appendValueInput("LIST").setCheck("Array");
    this.appendStatementInput("DO").setCheck(null).appendField("");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    if (this.setStyle) {
      this.setStyle("control_blocks");
    } else {
      this.setColour(120);
    }
    this.setTooltip("Iterate over each item in a list");
  }
};

// ----------------- Flow Statements (break / continue) -----------------
Blockly.Blocks["controls_flow_statements"] = {
  init: function () {
    this.appendDummyInput()
      .appendField(new Blockly.FieldDropdown([["break","BREAK"], ["continue","CONTINUE"]]), "FLOW");
    this.setPreviousStatement(true, null);
    this.setNextStatement(false);
    if (this.setStyle) {
      this.setStyle("control_blocks");
    } else {
      this.setColour(120);
    }
    this.setTooltip("Break out of or continue current loop");
  }
};

// ----------------- If / If-Else -----------------
Blockly.Blocks["controls_if"] = {
  init: function () {
    this.appendValueInput("IF0")
      .setCheck("Boolean")
      .appendField("if");
    this.appendStatementInput("DO0").setCheck(null).appendField("");
    this.appendDummyInput("ELSE_CONTAINER")
      .appendField("else");
    this.appendStatementInput("ELSE").setCheck(null).appendField("");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    if (this.setStyle) {
      this.setStyle("control_blocks");
    } else {
      this.setColour(120);
    }
    this.setTooltip("If / else statement");
  }
};
