/**
 * @license
 * Copyright 2023 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import * as Blockly from "blockly/core";

Blockly.Blocks["digital_write"] = {
    init: function () {
        this.appendDummyInput()
            .appendField("set digital pin")
            .appendField(
                new Blockly.FieldDropdown([
                    ["IO0", "0"],
                    ["IO2", "2"],
                    ["IO4", "4"],
                    ["IO5", "5"],
                    ["IO12", "12"],
                    ["IO13", "13"],
                    ["IO14", "14"],
                    ["IO15", "15"],
                    ["IO17", "17"],
                    ["IO18", "18"],
                    ["IO19", "19"],
                    ["IO21", "21"],
                    ["IO22", "22"],
                    ["IO23", "23"],
                    ["IO25", "25"],
                    ["IO26", "26"],
                    ["IO27", "27"],
                    ["IO32", "32"],
                    ["IO33", "33"],
                ]),
                "pin"
            );
        this.appendDummyInput()
            .appendField("output as")
            .appendField(
                new Blockly.FieldDropdown([
                    ["HIGH", "1"],
                    ["LOW", "0"],
                ]),
                "state"
            );
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(195);
        this.setTooltip("set digital pin as output, and give its state");
        this.setHelpUrl("https://www.thecubeafrica.com");
    },
};
// Blockly.Blocks['LED_blinking'] = {
//     init: function () {
//         this.appendDummyInput()
//             .appendField("Blink LED on pin")
//             .appendField(
//                 new Blockly.FieldDropdown([
//                     ["IO0", "0"],
//                     ["IO2", "2"],
//                     ["IO4", "4"],
//                     ["IO5", "5"],
//                     ["IO12", "12"],
//                     ["IO13", "13"],
//                     ["IO14", "14"],
//                     ["IO15", "15"],
//                     ["IO17", "17"],
//                     ["IO18", "18"],
//                     ["IO19", "19"],
//                     ["IO21", "21"],
//                     ["IO22", "22"],
//                     ["IO23", "23"],
//                     ["IO25", "25"],
//                     ["IO26", "26"],
//                     ["IO27", "27"],
//                     ["IO32", "32"],
//                     ["IO33", "33"]
//                 ]),
//                 "pin"
//             );
//         this.appendDummyInput()
//             .appendField("for")
//             .appendField(new Blockly.FieldNumber(10000, 0, undefined, 1), "BLINKING_DURATION")
//             .appendField("ms");
//         this.appendDummyInput()
//             .appendField("with interval")
//             .appendField(new Blockly.FieldNumber(500, 0, undefined, 1), "BLINKING_INTERVAL")
//             .appendField("ms");
//         this.setInputsInline(true);
//         this.setPreviousStatement(true, null);
//         this.setNextStatement(true, null);
//         this.setColour(195);
//         this.setTooltip("Blinks an LED on the selected ESP32 pin for a given duration with the specified ON/OFF interval.");
//         this.setHelpUrl("https://www.arduino.cc/reference/en/");
//     }
// };
Blockly.Blocks['analog_write'] = {
  init: function() {
    this.appendDummyInput()
      .appendField('set PWM pin')
      .appendField(new Blockly.FieldDropdown([
          ['IO2', '2'],
          ['IO5', '5'],
          ['IO12', '12'],
          ['IO13', '13'],
          ['IO14', '14'],
          ['IO15', '15'],
          ['IO18', '18'],
          ['IO19', '19'],
          ['IO21', '21'],
          ['IO22', '22'],
          ['IO25', '25'],
          ['IO26', '26'],
          ['IO27', '27']
        ]), 'PIN')
      .appendField('output as')
      .appendField(new Blockly.FieldNumber(255, 0, 1023, 1), 'PWM');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip('Analog Write');
    this.setHelpUrl('');
    this.setColour(195);
  }
};
Blockly.Blocks['digital_read'] = {
  init: function() {
    this.appendDummyInput()
      .appendField('read digital pin')
      .appendField(new Blockly.FieldDropdown([
          ['IO0', '0'],
          ['IO2', '2'],
          ['IO4', '4'],
          ['IO5', '5'],
          ['IO12', '12'],
          ['IO13', '13'],
          ['IO14', '14'],
          ['IO15', '15'],
          ['IO17', '17'],
          ['IO18', '18'],
          ['IO19', '19'],
          ['IO21', '21'],
          ['IO22', '22'],
          ['IO23', '23'],
          ['IO25', '25'],
          ['IO26', '26'],
          ['IO27', '27'],
          ['IO32', '32'],
          ['IO33', '33']
        ]), 'pin');
    this.setOutput(true, 'Number');
    this.setColour(195);
    this.setTooltip('Read the state of a digital pin (0 or 1)');
    this.setHelpUrl('');
  }
};

Blockly.Blocks['analog_read'] = {
  init: function() {
    this.appendDummyInput()
        .appendField('Read Analog Pin')
        .appendField(new Blockly.FieldDropdown([
          ['IO2', '2'],
          ['IO5', '5'],
          ['IO12', '12'],
          ['IO13', '13'],
          ['IO14', '14'],
          ['IO15', '15'],
          ['IO18', '18'],
          ['IO19', '19'],
          ['IO21', '21'],
          ['IO22', '22'],
          ['IO25', '25'],
          ['IO26', '26'],
          ['IO27', '27']
        ]), 'PIN');
    this.setOutput(true, 'Number');
    this.setTooltip("Read the state of an analog pin");
    this.setColour(195);
    this.setHelpUrl("");
  }
};
