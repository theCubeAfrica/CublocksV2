/**
 * @license
 * Copyright 2023 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import * as Blockly from "blockly/core";

Blockly.Blocks["setup_loop"] = {
    init: function () {
        this.setColour(255);
        this.setHelpUrl("https://www.arduino.cc/en/Reference/Loop");
        this.appendDummyInput("").appendField("Once:");
        this.appendStatementInput("DO");
        this.appendDummyInput().appendField("Forever:");
        this.appendStatementInput("LOOP");
        this.setInputsInline(false);
        this.setTooltip("Define 'setup()' and 'loop()' functions");
        this.contextMenu = false;
    },
    /** @return {!boolean} True if the block instance is in the workspace. */
    getArduinoLoopsInstance: function () {
        return true;
    },
};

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
            )
            .appendField("output as")
            .appendField(
                new Blockly.FieldDropdown([
                    ["HIGH", "1"],
                    ["LOW", "0"],
                ]),
                "state"
            );
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(255);
        this.setTooltip("");
        this.setHelpUrl("https://www.thecubeafrica.com");
    },
};

Blockly.Blocks["analog_write"] = {
    init: function () {
        this.appendDummyInput()
            .appendField("set PWM pin")
            .appendField(
                new Blockly.FieldDropdown([
                    ["IO2", "2"],
                    ["IO5", "5"],
                    ["IO12", "12"],
                    ["IO13", "13"],
                    ["IO14", "14"],
                    ["IO15", "15"],
                    ["IO18", "18"],
                    ["IO19", "19"],
                    ["IO21", "21"],
                    ["IO22", "22"],
                    ["IO25", "25"],
                    ["IO26", "26"],
                    ["IO27", "27"],
                ]),
                "pin"
            )
            .appendField("output as")
            .appendField(new Blockly.FieldNumber(255, 0, 1023), "pwm");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(255);
        this.setTooltip("");
        this.setHelpUrl("https://www.thecubeafrica.com");
    },
};

Blockly.Blocks["digital_read"] = {
    init: function () {
        this.appendDummyInput()
            .appendField("read status of digital pin")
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
        this.setOutput(true, "Boolean");
        this.setColour(255);
        this.setTooltip("");
        this.setHelpUrl("https://www.thecubeafrica.com");
    },
};

Blockly.Blocks["analog_read"] = {
    init: function () {
        this.appendDummyInput()
            .appendField("read analog pin")
            .appendField(
                new Blockly.FieldDropdown([
                    ["IO13", "13"],
                    ["IO14", "14"],
                    ["IO26", "26"],
                    ["IO32", "32"],
                    ["IO34", "34"],
                    ["IO35", "35"],
                    ["IO36", "36"],
                    ["IO39", "39"],
                ]),
                "pin"
            );
        this.setOutput(true, "Number");
        this.setColour(255);
        this.setTooltip("");
        this.setHelpUrl("https://www.thecubeafrica.com");
    },
};
