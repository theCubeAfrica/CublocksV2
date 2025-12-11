/**
 * @license
 * Copyright 2023 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import * as Blockly from "blockly/core";

//Start of Actuators

//Motor Connection
// Blockly.Blocks["motor_connect"] = {
//     init: function () {
//         this.appendDummyInput("motorConnect")
//             .appendField(
//                 new Blockly.FieldImage(
//                     "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iI2ZmYzEwNyIgZD0iTTEyLDJMMTcsMTJIMjdMMjIsMjJMMTIsMThMNywxN0wxMiwyWiIvPjwvc3ZnPg==",
//                     15,
//                     15,
//                     { alt: "⚙", flipRtl: "FALSE" }
//                 )
//             )
//             .appendField("Connect Motor")
//             .appendField(
//                 new Blockly.FieldDropdown([
//                     ["M1", "1"],
//                     ["M2", "2"],
//                     ["M3", "3"],
//                     ["M4", "4"],
//                 ]),
//                 "connectMotor"
//             )
//             .appendField("DIR 1")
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
//                     ["IO33", "33"],
//                 ]),
//                 "dirOne"
//             )
//             .appendField("DIR 2")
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
//                     ["IO33", "33"],
//                 ]),
//                 "dirTwo"
//             )
//             .appendField("SPEED")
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
//                     ["IO33", "33"],
//                 ]),
//                 "motorSpeed"
//             );
//         this.setInputsInline(true);
//         this.setPreviousStatement(true, null);
//         this.setNextStatement(true, null);
//         this.setTooltip("Motor Control Initializing");
//         this.setHelpUrl("https://www.thecubeafrica.com/contact");
//         this.setStyle('control_blocks');
//     },
// };

//Run motor connection

Blockly.Blocks["run_motor"] = {
    init: function () {
        this.appendDummyInput("NAME")
            .appendField(
                new Blockly.FieldImage(
                    "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iIzAwYjY0NCIgZD0iTTE5LDEzSDVWMkgxOXYxMU0xMiwxOGExLDEgMCAwLDAtMS0xQTEsMSAwIDAsMCAxMCwxOEExLDEgMCAwLDAgMTEsMTlBMSwxIDAgMCwwIDEyLDE4TTE5LDE4YTEsMSAwIDAsMC0xLTFBMSwxIDAgMCwwIDE3LDE4QTEsMSAwIDAsMCAxOCwxOUExLDEgMCAwLDAgMTksMThaIi8+PC9zdmc+",
                    30,
                    30,
                    { alt: "🚗", flipRtl: "FALSE" }
                )
            )
            .appendField("🚀 GO Motor ");
        this.appendDummyInput()
            .appendField(
                new Blockly.FieldDropdown([
                    ["M1 🟢", "1"],
                    ["M2 🔵", "2"],
                    ["M3 🟡", "3"],
                    ["M4 🟣", "4"],
                ]),
                "motor_number"
            );
        this.appendDummyInput()
            .appendField("in direction");
        this.appendDummyInput()
            .appendField(
                new Blockly.FieldDropdown([
                    ["forward 🚀", "FORWARD"],
                    ["reverse 🔙", "BACKWARD"],
                ]),
                "motor_direction"
            );
        this.appendDummyInput()
            .appendField("💨 with Speed:");
        this.appendDummyInput()
            .appendField(new Blockly.FieldTextInput("50"), "speed_value");
        this.appendDummyInput()
            .appendField("%");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setTooltip("Make your robot zoom! 🏎💨");
        this.setHelpUrl("");
        this.setStyle('control_blocks');
    },
};

// Cheking and stopping motor
Blockly.Blocks["stop_motor"] = {
    init: function () {
        this.appendDummyInput("motorStop")
            .appendField(
                new Blockly.FieldImage(
                    "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iI2U1MzkzNSIgZD0iTTEyLDJMNiwxMkgxOEwxMiwyMk0xMiwxNUExLDEgMCAwLDAgMTEsMTZBMSwxIDAgMCwwIDEwLDE1QTEsMSAwIDAsMCAxMSwxNEExLDEgMCAwLDAgMTIsMTVaIi8+PC9zdmc+",
                    30,
                    30,
                    { alt: "🛑", flipRtl: "FALSE" }
                )
            )
            .appendField("🛑 STOP MOTOR!");
        this.appendDummyInput()
            .appendField(
                new Blockly.FieldDropdown([["stop", "STOP"]]),
                "motor_status"
            );
        this.appendDummyInput()
            .appendField("motor");
        this.appendDummyInput()
            .appendField(
                new Blockly.FieldDropdown([
                    ["M1", "1"],
                    ["M2", "2"],
                    ["M3", "3"],
                    ["M4", "4"],
                ]),
                "motor_no"
            );
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setTooltip("Hit the brakes! 🚫⚡");
        this.setHelpUrl("");
        this.setStyle('control_blocks');
    },
};

// set servo
Blockly.Blocks["setting_our_servo"] = {
    init: function () {
        this.appendDummyInput("ourServoSet")
            .appendField(
                new Blockly.FieldImage(
                    "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iIzhiNjBjYiIgZD0iTTEyLDJMMTAsOEg0TDEyLDIyTDIwLDhIMTRMMTIsMloiLz48L3N2Zz4=",
                    30,
                    30,
                    { alt: "🦾", flipRtl: "FALSE" }
                )
            )
            .appendField("🦾 Move ROBOT");
        this.appendDummyInput()
            .appendField("set servo on");
        this.appendDummyInput()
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
                "our_servo_set"
            );
        this.appendDummyInput()
            .appendField("✋ to angle:");
        this.appendDummyInput()
            .appendField(new Blockly.FieldTextInput("90"), "our_angle_set");
        this.appendDummyInput()
            .appendField("°");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setTooltip("Make the robot wave! 👋 0-180°");
        this.setHelpUrl("");
        this.setStyle('control_blocks');
    },
};

//.............................................................................
