// /**
//  * @license
//  * Copyright 2023 Google LLC
//  * SPDX-License-Identifier: Apache-2.0
//  */

// import * as Blockly from "blockly/core";

// //Touch Sensor

// Blockly.Blocks["touch_sensor"] = {
//     init: function () {
//         this.appendDummyInput()
//             .appendField("read touch pin")
//             .appendField(
//                 new Blockly.FieldDropdown([
//                     ["IO04", "4"],
//                     ["IO0", "0"],
//                     ["IO02", "2"],
//                     ["IO15", "15"],
//                     ["IO13", "13"],
//                     ["IO12", "12"],
//                     ["IO14", "14"],
//                     ["IO27", "27"],
//                     ["IO33", "33"],
//                     ["IO32", "32"],
//                 ]),
//                 "pin"
//             );
//         this.setOutput(true, "Number");
//         this.setStyle('control_blocks');
//         this.setTooltip("");
//         this.setHelpUrl("https://www.thecubeafrica.com");
//     },
// };

// Blockly.Blocks["ultrasonic"] = {
//     init: function () {
//         this.appendDummyInput().appendField(
//             "get ultrasonic sensor distance (cm) |"
//         );
//         this.appendDummyInput()
//             .appendField("trig")
//             .appendField(
//                 new Blockly.FieldDropdown([
//                     ["IO2", "2"],
//                     ["IO4", "4"],
//                     ["IO5", "5"],
//                     ["IO12", "12"],
//                     ["IO13", "13"],
//                     ["IO14", "14"],
//                     ["IO15", "15"],
//                     ["IO16", "16"],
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
//                     ["IO33", "33"],
//                 ]),
//                 "TRIG"
//             );
//         this.appendDummyInput()
//             .appendField("echo")
//             .appendField(
//                 new Blockly.FieldDropdown([
//                     ["IO2", "2"],
//                     ["IO4", "4"],
//                     ["IO5", "5"],
//                     ["IO12", "12"],
//                     ["IO13", "13"],
//                     ["IO14", "14"],
//                     ["IO15", "15"],
//                     ["IO16", "16"],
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
//                     ["IO33", "33"],
//                 ]),
//                 "ECHO"
//             );
//         this.setInputsInline(true);
//         this.setOutput(true, "Number");
//         this.setStyle('control_blocks');
//         this.setTooltip("");
//         this.setHelpUrl("");
//     },
// };

// Blockly.Blocks["digital_sensor"] = {
//     init: function () {
//         this.appendDummyInput().appendField("read digital sensor ");
//         this.appendDummyInput().appendField(
//             new Blockly.FieldDropdown([
//                 ["PIR", "pir"],
//                 ["IR(proximity)", "ir"],
//                 ["Soil moisture", "soilmoisture"],
//                 ["hall effect/magnetic field", "magnetic_field"],
//                 ["touch", "touch"],
//                 ["Generic", "generic"],
//             ]),
//             "SENSOR"
//         );
//         this.appendDummyInput()
//             .appendField("at")
//             .appendField(
//                 new Blockly.FieldDropdown([
//                     ["IO2", "2"],
//                     ["IO4", "4"],
//                     ["IO5", "5"],
//                     ["IO12", "12"],
//                     ["IO13", "13"],
//                     ["IO14", "14"],
//                     ["IO15", "15"],
//                     ["IO16", "16"],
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
//                     ["IO33", "33"],
//                 ]),
//                 "PIN"
//             );
//         this.setInputsInline(true);
//         this.setOutput(true, ["Boolean", "Number"]);
//         this.setStyle('control_blocks');
//         this.setTooltip("");
//         this.setHelpUrl("");
//     },
// };

// Blockly.Blocks["analog_sensor"] = {
//     init: function () {
//         this.appendDummyInput().appendField("read analog sensor ");
//         this.appendDummyInput().appendField(
//             new Blockly.FieldDropdown([
//                 ["light / photoresistor", "ldr"],
//                 ["raindrop", "rain"],
//                 ["Soil moisture", "soilmoisture"],
//                 ["sound / microphone", "sound"],
//                 ["gas sensor", "gas"],
//                 ["Generic", "generic"],
//             ]),
//             "SENSOR"
//         );
//         this.appendDummyInput()
//             .appendField("at")
//             .appendField(
//                 new Blockly.FieldDropdown([
//                     ["IO13", "13"],
//                     ["IO14", "14"],
//                     ["IO26", "26"],
//                     ["IO32", "32"],
//                     ["IO33", "33"],
//                     ["IO34", "34"],
//                     ["IO35", "35"],
//                     ["IO36", "36"],
//                     ["IO39", "39"],
//                 ]),
//                 "PIN"
//             );
//         this.setInputsInline(true);
//         this.setOutput(true, "Number");
//         this.setStyle('control_blocks');
//         this.setTooltip("");
//         this.setHelpUrl("");
//     },
// };

// Blockly.Blocks["dht_sensor"] = {
//     init: function () {
//         this.appendDummyInput().appendField("get");
//         this.appendDummyInput().appendField(
//             new Blockly.FieldDropdown([
//                 ["temperature", "Temperature"],
//                 ["humidity", "Humidity"],
//             ]),
//             "SENSOR"
//         );
//         this.appendDummyInput()
//             .appendField("from DHT11 sensor at pin")
//             .appendField(
//                 new Blockly.FieldDropdown([
//                     ["IO2", "2"],
//                     ["IO4", "4"],
//                     ["IO5", "5"],
//                     ["IO12", "12"],
//                     ["IO13", "13"],
//                     ["IO14", "14"],
//                     ["IO15", "15"],
//                     ["IO16", "16"],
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
//                     ["IO33", "33"],
//                 ]),
//                 "PIN"
//             );
//         this.setInputsInline(true);
//         this.setOutput(true, null);
//         this.setStyle('control_blocks');
//         this.setTooltip("");
//         this.setHelpUrl("");
//     },
// };
