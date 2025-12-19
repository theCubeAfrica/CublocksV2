import * as Blockly from "blockly/core";

// ----------------- Digital Write -----------------
Blockly.Blocks["digital_write"] = {
  init: function () {
    this.appendDummyInput()
      .appendField("set digital pin");
    this.appendDummyInput()
      .appendField(
        new Blockly.FieldDropdown([
          ["IO0", "0"], ["IO2", "2"], ["IO4", "4"], ["IO5", "5"],
          ["IO12", "12"], ["IO13", "13"], ["IO14", "14"], ["IO15", "15"],
          ["IO17", "17"], ["IO18", "18"], ["IO19", "19"], ["IO21", "21"],
          ["IO22", "22"], ["IO23", "23"], ["IO25", "25"], ["IO26", "26"],
          ["IO27", "27"], ["IO32", "32"], ["IO33", "33"]
        ]),
        "PIN"
      );
    this.appendDummyInput()
      .appendField("output as");
    this.appendDummyInput()
      .appendField(
        new Blockly.FieldDropdown([["HIGH", "1"], ["LOW", "0"]]),
        "STATE"
      );
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setStyle('esp_blocks');
    this.setTooltip("Set a digital pin HIGH or LOW");
  }
};

// ----------------- Digital Read -----------------
Blockly.Blocks["digital_read"] = {
  init: function () {
    this.appendDummyInput()
      .appendField("read digital pin")
      .appendField(
        new Blockly.FieldDropdown([
          ["IO0", "0"], ["IO2", "2"], ["IO4", "4"], ["IO5", "5"],
          ["IO12", "12"], ["IO13", "13"], ["IO14", "14"], ["IO15", "15"],
          ["IO17", "17"], ["IO18", "18"], ["IO19", "19"], ["IO21", "21"],
          ["IO22", "22"], ["IO23", "23"], ["IO25", "25"], ["IO26", "26"],
          ["IO27", "27"], ["IO32", "32"], ["IO33", "33"]
        ]),
        "PIN"
      );
    this.setOutput(true, "Number");
    this.setStyle('esp_blocks');
    this.setTooltip("Read the state of a digital pin (0 or 1)");
  }
};

// ----------------- Analog Write (PWM) -----------------
Blockly.Blocks["analog_write"] = {
  init: function () {
    this.appendDummyInput()
      .appendField("set PWM pin")
      .appendField(
        new Blockly.FieldDropdown([
          ["IO2", "2"], ["IO5", "5"], ["IO12", "12"], ["IO13", "13"],
          ["IO14", "14"], ["IO15", "15"], ["IO18", "18"], ["IO19", "19"],
          ["IO21", "21"], ["IO22", "22"], ["IO25", "25"], ["IO26", "26"],
          ["IO27", "27"]
        ]),
        "PIN"
      )
      .appendField("duty");
    this.appendValueInput("DUTY")
      .setCheck("Number");
    this.setInputsInline(true);
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setStyle('esp_blocks');
    this.setTooltip("Set PWM duty cycle on a pin (0-1023)");
  }
};

// ----------------- Analog Read -----------------
Blockly.Blocks["analog_read"] = {
  init: function () {
    this.appendDummyInput()
      .appendField("read analog pin")
      .appendField(
        new Blockly.FieldDropdown([
          ["IO2", "2"], ["IO5", "5"], ["IO12", "12"], ["IO13", "13"],
          ["IO14", "14"], ["IO15", "15"], ["IO18", "18"], ["IO19", "19"],
          ["IO21", "21"], ["IO22", "22"], ["IO25", "25"], ["IO26", "26"],
          ["IO27", "27"]
        ]),
        "PIN"
      );
    this.setOutput(true, "Number");
    this.setStyle('esp_blocks');
    this.setTooltip("Read analog value from pin");
  }
};

// ----------------- LED Control -----------------
Blockly.Blocks["set_led_pin"] = {
  init: function () {
    this.appendDummyInput()
      .appendField("use LED on pin")
      .appendField(
        new Blockly.FieldDropdown([
          ["IO2", "2"], ["IO4", "4"], ["IO5", "5"], ["IO12", "12"],
          ["IO13", "13"], ["IO14", "14"], ["IO15", "15"]
        ]),
        "PIN"
      );
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setStyle('esp_blocks');
    this.setTooltip("Select which pin the LED is connected to");
  }
};

Blockly.Blocks["led_on"] = {
  init: function () {
    this.appendDummyInput().appendField("turn LED ON");
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setStyle('esp_blocks');
  }
};

Blockly.Blocks["led_off"] = {
  init: function () {
    this.appendDummyInput().appendField("turn LED OFF");
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setStyle('esp_blocks');
  }
};

// ----------------- Digital Write with Variable Pin -----------------
Blockly.Blocks["digital_write_variable"] = {
  init: function () {
    this.appendValueInput("PIN")
      .setCheck("Number")
      .appendField("set digital pin");
    this.appendDummyInput()
      .appendField("output as")
      .appendField(
        new Blockly.FieldDropdown([["HIGH", "1"], ["LOW", "0"]]),
        "STATE"
      );
    this.setInputsInline(true);
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setStyle('esp_blocks');
    this.setTooltip("Set a digital pin HIGH or LOW using variable pin number");
  }
};
