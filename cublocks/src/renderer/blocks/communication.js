/**
 * @license
 * Copyright 2023 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import * as Blockly from "blockly/core";

//..........................................................Serial start.......................................................................
Blockly.Blocks["init_serial"] = {
    init: function () {
        this.appendDummyInput()
            .appendField("set serial");
        this.appendDummyInput()
            .appendField(
                new Blockly.FieldDropdown([
                    ["2", "2"],
                    ["1", "1"],
                    ["0", "0"],
                ]),
                "serial"
            );
        this.appendDummyInput()
            .appendField("baudrate to");
        this.appendDummyInput()
            .appendField(
                new Blockly.FieldDropdown([
                    ["9600", "9600"],
                    ["19200", "19200"],
                    ["38400", "38400"],
                    ["57600", "57600"],
                    ["74880", "74880"],
                    ["115200", "115200"],
                    ["250000", "250000"],
                ]),
                "baudrate"
            );
        this.appendDummyInput()
            .appendField("use PIN");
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
                "tx"
            );
        this.appendDummyInput()
            .appendField("as TX and");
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
                "rx"
            );
        this.appendDummyInput()
            .appendField("as RX");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setStyle('control_blocks');
        this.setTooltip("");
        this.setHelpUrl("https://www.thecubeafrica.com");
    },
};

Blockly.Blocks["serial_write"] = {
    init: function () {
        this.appendDummyInput()
            .appendField("write");
        this.appendDummyInput()
            .appendField(
                new Blockly.FieldTextInput("send serial data"),
                "serialInput"
            );
        this.appendDummyInput()
            .appendField("on serial");
        this.appendDummyInput()
            .appendField(
                new Blockly.FieldDropdown([
                    ["2", "2"],
                    ["1", "1"],
                    ["0", "0"],
                ]),
                "serialselct"
            );

        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setTooltip("send data to serial");
        this.setHelpUrl("");
        this.setStyle('control_blocks');
    },
};

Blockly.Blocks["serial_check"] = {
    init: function () {
        this.appendDummyInput()
            .appendField("is data available on serial ")
            .appendField(
                new Blockly.FieldDropdown([
                    ["2", "2"],
                    ["1", "1"],
                    ["0", "0"],
                ]),
                "serialselct"
            );
        this.setOutput(true, "Boolean");
        this.setStyle('control_blocks');
        this.setTooltip("");
        this.setHelpUrl("https://www.thecubeafrica.com");
    },
};

Blockly.Blocks["serial_read"] = {
    init: function () {
        this.appendDummyInput()
            .appendField("read data from serial ")
            .appendField(
                new Blockly.FieldDropdown([
                    ["2", "2"],
                    ["1", "1"],
                    ["0", "0"],
                ]),
                "serialselct"
            );
        this.setOutput(true, null);
        this.setStyle('control_blocks');
        this.setTooltip("");
        this.setHelpUrl("https://www.thecubeafrica.com");
    },
};

Blockly.Blocks["serial_input_equals"] = {
    init: function () {
        // Main input with editable text field
        this.appendDummyInput()
            .appendField("Is data from serial ");
        this.appendDummyInput()
            .appendField(
                new Blockly.FieldDropdown([
                    ["2", "2"],
                    ["1", "1"],
                    ["0", "0"],
                ]),
                "serialselct"
            );
        this.appendDummyInput()
            .appendField("equals to");
        this.appendDummyInput()
            .appendField(new Blockly.FieldTextInput("Hello"), "input_value");

        this.setOutput(true, "Boolean");
        this.setStyle('control_blocks');
        this.setTooltip(
            "Check if serial data received matches the specified value"
        );
    },
};

// Blockly.Blocks["serial_input_text"] = {
//     init: function () {
//         // Main input with editable text field
//         this.appendDummyInput().appendField(
//             new Blockly.FieldTextInput("write txt"),
//             "input_value"
//         );

//         this.setOutput(true, null);
//         this.setStyle('control_blocks');
//         this.setTooltip(
//             "Check if serial data received matches the specified value"
//         );
//     },
// };

//...........................................................Serial end......................................................................

Blockly.Blocks["wifi"] = {
    init: function () {
        this.appendDummyInput().appendField("Configure Wi-Fi:");
        this.appendDummyInput()
            .appendField("SSID");
        this.appendDummyInput()
            .appendField(new Blockly.FieldTextInput("ssid"), "SSID");
        this.appendDummyInput()
            .appendField("PASSWORD");
        this.appendDummyInput()
            .appendField(new Blockly.FieldTextInput("password"), "PASSWORD");
        this.appendDummyInput()
            .appendField("IP ADDRESS");
        this.appendDummyInput()
            .appendField(new Blockly.FieldTextInput("IP address"), "IPADDRESS");
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setStyle('control_blocks');
        this.setTooltip("");
        this.setHelpUrl("");
    },
};

Blockly.Blocks["wifi_navigation"] = {
    init: function () {
        this.appendDummyInput().appendField("Configure Wi-Fi:");
        this.appendDummyInput()
            .appendField("SSID");
        this.appendDummyInput()
            .appendField(new Blockly.FieldTextInput("ssid"), "SSID");
        this.appendDummyInput()
            .appendField("PASSWORD");
        this.appendDummyInput()
            .appendField(new Blockly.FieldTextInput("password"), "PASSWORD");
        this.appendDummyInput()
            .appendField("IP ADDRESS");
        this.appendDummyInput()
            .appendField(new Blockly.FieldTextInput("IP address"), "IPADDRESS");
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setStyle('control_blocks');
        this.setTooltip("");
        this.setHelpUrl("");
    },
};

//.....................ESP NOW MORSE CODE..................................
Blockly.Blocks["sender_mac"] = {
    init: function () {
        this.appendDummyInput().appendField("Sender MAC Address");
        this.appendDummyInput()
            .appendField("0xAA, 0xAA, 0xAA, 0xAA, 0xAA, 0x")
            .appendField(
                new Blockly.FieldDropdown([
                    ["01", "0x01"],
                    ["02", "0x02"],
                    ["03", "0x03"],
                    ["04", "0x04"],
                    ["05", "0x05"],
                    ["06", "0x06"],
                    ["07", "0x07"],
                    ["08", "0x08"],
                    ["09", "0x09"],
                    ["10", "0x10"],
                    ["11", "0x11"],
                    ["12", "0x12"],
                    ["13", "0x13"],
                    ["14", "0x14"],
                    ["15", "0x15"],
                    ["16", "0x16"],
                    ["17", "0x17"],
                    ["18", "0x18"],
                ]),
                "SENDER_ADDRESS"
            );
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setStyle('control_blocks');
        this.setTooltip("");
        this.setHelpUrl("");
    },
};

Blockly.Blocks["receiver_mac"] = {
    init: function () {
        this.appendDummyInput().appendField("Receiver MAC Address");
        this.appendDummyInput()
            .appendField("0xAA, 0xAA, 0xAA, 0xAA, 0xAA, 0x")
            .appendField(
                new Blockly.FieldDropdown([
                    ["01", "0x01"],
                    ["02", "0x02"],
                    ["03", "0x03"],
                    ["04", "0x04"],
                    ["05", "0x05"],
                    ["06", "0x06"],
                    ["07", "0x07"],
                    ["08", "0x08"],
                    ["09", "0x09"],
                    ["10", "0x10"],
                    ["11", "0x11"],
                    ["12", "0x12"],
                    ["13", "0x13"],
                    ["14", "0x14"],
                    ["15", "0x15"],
                    ["16", "0x16"],
                    ["17", "0x17"],
                    ["18", "0x18"],
                ]),
                "RECEIVER_ADDRESS"
            );
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setStyle('control_blocks');
        this.setTooltip("");
        this.setHelpUrl("");
    },
};

Blockly.Blocks["espnow_morse_start"] = {
    init: function () {
        this.appendDummyInput().appendField("ESP-NOW START ");
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setStyle('control_blocks');
        this.setTooltip("");
        this.setHelpUrl("");
    },
};

Blockly.Blocks["morse_key_indicator"] = {
    init: function () {
        this.appendDummyInput().appendField("Morse");
        this.appendDummyInput()
            .appendField("Key");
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
                "KEY"
            );
        this.appendDummyInput()
            .appendField("Indicator");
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
                "INDICATOR"
            );
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setStyle('control_blocks');
        this.setTooltip("");
        this.setHelpUrl("");
    },
};

//.....................ESP NOW MORSE CODE..................................

//.....................GATE WAY..................................
Blockly.Blocks["gateway_ip"] = {
    init: function () {
        this.appendDummyInput().appendField("Gateway IP Address");
        this.appendDummyInput().appendField(
            new Blockly.FieldTextInput("IP Address"),
            "IP_ADDRESS"
        );
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setStyle('control_blocks');
        this.setTooltip("");
        this.setHelpUrl("");
    },
};

Blockly.Blocks["gateway_start"] = {
    init: function () {
        this.appendDummyInput().appendField(" Gateway Start");
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setStyle('control_blocks');
        this.setTooltip("");
        this.setHelpUrl("");
    },
};

Blockly.Blocks["gateway_ip_config"] = {
    init: function () {
        this.appendDummyInput().appendField("Configure Gateway ");
        this.appendDummyInput()
            .appendField("SSID");
        this.appendDummyInput()
            .appendField(new Blockly.FieldTextInput("ssid"), "SSID");
        this.appendDummyInput()
            .appendField("PASSWORD");
        this.appendDummyInput()
            .appendField(new Blockly.FieldTextInput("Password"), "PASSWORD");
        this.appendDummyInput()
            .appendField("IP ");
        this.appendDummyInput()
            .appendField(new Blockly.FieldTextInput("ip"), "IP_ADDRESS");
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setStyle('control_blocks');
        this.setTooltip("");
        this.setHelpUrl("");
    },
};

// PRINT TEXT BLOCK
Blockly.Blocks["print_text"] = {
    init: function () {
        this.appendValueInput("TEXT")
            .setCheck(null)
            .appendField("print");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setStyle('control_blocks');
        this.setTooltip("Print text to console");
        this.setHelpUrl("");
    },
};

// SIMPLE SAY BLOCK  
Blockly.Blocks["say"] = {
    init: function () {
        this.appendDummyInput()
            .appendField("say")
            .appendField(new Blockly.FieldTextInput("Hello"), "MESSAGE");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setStyle('control_blocks');
        this.setTooltip("Say a message");
        this.setHelpUrl("");
    },
};

// PRINT VARIABLE BLOCK
Blockly.Blocks["print_variable"] = {
    init: function () {
        this.appendDummyInput()
            .appendField("print variable")
            .appendField(new Blockly.FieldTextInput("temp"), "VAR_NAME");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setStyle('control_blocks');
        this.setTooltip("Print the value of a variable");
        this.setHelpUrl("");
    },
};

// FORMATTED PRINT BLOCK
Blockly.Blocks["print_formatted"] = {
    init: function () {
        this.appendDummyInput()
            .appendField("print");
        this.appendDummyInput()
            .appendField(new Blockly.FieldTextInput("Temperature: "), "LABEL");
        this.appendDummyInput()
            .appendField("variable");
        this.appendDummyInput()
            .appendField(new Blockly.FieldTextInput("temp"), "VAR_NAME");
        this.appendDummyInput()
            .appendField("unit");
        this.appendDummyInput()
            .appendField(new Blockly.FieldTextInput("°C"), "UNIT");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setStyle('control_blocks');
        this.setTooltip("Print formatted text with variable and unit");
        this.setHelpUrl("");
    },
};

//.....................GATE WAY..................................
