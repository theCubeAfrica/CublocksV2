/**
 * @license
 * Copyright 2023 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import * as Blockly from "blockly/core";

// Send to terminal block with input placeholder
Blockly.Blocks["send_to_terminal"] = {
    init: function () {
        this.appendDummyInput()
            .appendField("Send")
            .appendField(new Blockly.FieldTextInput("Hello"), "MESSAGE")
            .appendField("to terminal");
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(230);
        this.setTooltip("Send text or numbers to the terminal");
        this.setHelpUrl("");
    },
};

Blockly.Blocks["terminal_input_equals"] = {
    init: function () {
        // Main input with editable text field
        this.appendDummyInput()
            .appendField("Is data from terminal equals to")
            .appendField(new Blockly.FieldTextInput("Hello"), "INPUT_VALUE");

        this.setOutput(true, "Boolean");
        this.setColour(230);
        this.setTooltip("Check if terminal input matches the specified value");
    },
};

// "Get number from terminal" block
Blockly.Blocks["get_data_from_terminal"] = {
    init: function () {
        this.appendDummyInput().appendField("Get data from terminal");
        this.setOutput(true, null);
        this.setColour(230);
        this.setTooltip("Read a data from terminal input");
        this.setHelpUrl("");
    },
};

//Bluetooth Communication
Blockly.Blocks["ble_name"] = {
    init: function () {
        this.appendDummyInput("bleName")
            .appendField(
                new Blockly.FieldImage(
                    "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iIzI5NzllMyIgZD0iTTE0LjY1LDEzLjA4TDExLjUsMTBIMTdWM0g3TDMuNSw2LjUsNywxMFYxN0gxMVYxMy4wOEwxNC42NSwxN0gxN1YxMEwxNC42NSwxMy4wOFoiLz48Y2lyY2xlIGZpbGw9IiMyOTc5ZTMiIGN4PSI3LjUiIGN5PSIxNi41IiByPSIxLjUiLz48Y2lyY2xlIGZpbGw9IiMyOTc5ZTMiIGN4PSIxNi41IiBjeT0iNy41IiByPSIxLjUiLz48L3N2Zz4=",
                    30,
                    30,
                    { alt: "📶", flipRtl: "FALSE" }
                )
            )
            .appendField("📱set Bluetooth name to")
            .appendField(new Blockly.FieldTextInput("ESP32BLE"), "BLE");

        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setTooltip("Give your robot a cool Bluetooth name! ✨");
        this.setHelpUrl("https://thecubeafrica.com/contact");
        this.setColour(240);
    },
};

Blockly.Blocks["brightness_control"] = {
    init: function () {
        this.appendDummyInput("ledEnable")
            .appendField(
                new Blockly.FieldImage(
                    "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iI2ZmYzEwNyIgZD0iTTEyLDJBOSw5IDAgMCwwIDMsMTFBOSw5IDAgMCwwIDEyLDIyQTksOSAwIDAsMCAyMSwxMUE5LDkgMCAwLDAgMTIsMloiLz48cGF0aCBmaWxsPSIjZmZlYmMyIiBkPSJNMTIsMkE5LDkgMCAwLDAgMywxMUE5LDkgMCAwLDAgMTIsMjJNOSw5IDAgMCwxIDMsMTFBOSw5IDAgMCwxIDEyLDJaIi8+PC9zdmc+",
                    30,
                    30,
                    { alt: "💡", flipRtl: "FALSE" }
                )
            )
            .appendField("✨ Magic Light Control ✨");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setTooltip("Make lights brighter or dimmer! 🌙→☀️");
        this.setHelpUrl("https://thecubeafrica.com/contact");
        this.setColour(240);
    },
};

Blockly.Blocks["gamepad_control"] = {
    init: function () {
        this.appendDummyInput()
            .appendField(
                new Blockly.FieldImage(
                    "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iI2E0NWZmZiIgZD0iTTE3LDVIMkEyLDIgMCAwLDAsMCw3VjE5QTIsMiAwIDAsMCAyLDIxSDE3QTIsMiAwIDAsMCAxOSwxOVY3QTIsMiAwIDAsMCAxNyw1TTQsMTlIM1YxOEg0VjE5TTQsMTdIM3YtMUg0VjE3TTYsMTlINVYxOEg2VjE5TTYsMTdINVYxNkg2VjE3TTQsMTVIM3YtMUg0VjE1TTYsMTVINVYxNEg2VjE1TTgsMTlIN1YxOEg4VjE5TTgsMTdIN1YxNkg4VjE3TTE3LDE5SDlWMTVIMTdWMTlNMTMsMTNIMTFWMTFIMTNWMTNNMTUsMTNIMTRWMTFIMTVWMTNNMTcsMTNIMTZWMTFIMTdWMTNNMTMsMTVIMTFWMTRIMTNWMTVNMTUsMTVIMTRWMTRIMTVWMTVNMTcsMTVIMTZWMTRIMTdWMTVNMTMsMTdIMTFWMThIMTNWMTdNMTUsMTdIMTRWMThIMTVWMTdNMTcsMTdIMTZWMThIMTdWMTdNMTMsMTlIMTFWMjBIMTNWMTlNMTUsMTlIMTRWMjBIMTVWMTlNMTcsMTlIMTZWMjBIMTdWMTlNMTMsMTFIMTFWMTBIMTNWMTFNMTUsMTFIMTRWMTBIMTVWMTFNMTcsMTFIMTZWMTBIMTdWMTFNMTMsOUMxMyw4LjQ1IDEyLjU1LDggMTIsOFMxMSw4LjQ1IDExLDlWMTFIMTNWOVoiLz48L3N2Zz4=",
                    30,
                    30,
                    { alt: "🎮", flipRtl: "FALSE" }
                )
            )
            .appendField("Is")
            .appendField(
                new Blockly.FieldDropdown([
                    ["⬆️ Up Button", "U"],
                    ["⬅️ Left Button", "L"],
                    ["➡️ Right Button", "R"],
                    ["⬇️ Down Button", "D"],
                    ["🔺 Triangle", "T"],
                    ["⭕ Circle", "C"],
                    ["❌ Cross", "X"],
                    ["🟦 Square", "S"],
                ]),
                "gamepadControl"
            )
            .appendField("Pressed on Gamepad");
        this.setOutput(true, "Boolean");
        this.setColour(240);
        this.setTooltip("Gamepad Control Initializing");
        this.setHelpUrl("https://www.thecubeafrica.com/contact");
    },
};

//End of Bluetooth Communication

//..........................................................Serial start.......................................................................
Blockly.Blocks["init_serial"] = {
    init: function () {
        this.appendDummyInput()
            .appendField("set serial")
            .appendField(
                new Blockly.FieldDropdown([
                    ["2", "2"],
                    ["1", "1"],
                    ["0", "0"],
                ]),
                "serial"
            )
            .appendField("baudrate to")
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
            )
            .appendField("use PIN")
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
            )
            .appendField("as TX and")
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
            )
            .appendField("as RX");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(255);
        this.setTooltip("");
        this.setHelpUrl("https://www.thecubeafrica.com");
    },
};

Blockly.Blocks["serial_write"] = {
    init: function () {
        this.appendDummyInput("serialWrite")
            .appendField("write")
            .appendField(
                new Blockly.FieldTextInput("send serial data"),
                "serialInput"
            )

            .appendField("on serial")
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
        this.setColour(315);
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
        this.setColour(255);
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
        this.setColour(255);
        this.setTooltip("");
        this.setHelpUrl("https://www.thecubeafrica.com");
    },
};

Blockly.Blocks["serial_input_equals"] = {
    init: function () {
        // Main input with editable text field
        this.appendDummyInput()
            .appendField("Is data from serial ")
            .appendField(
                new Blockly.FieldDropdown([
                    ["2", "2"],
                    ["1", "1"],
                    ["0", "0"],
                ]),
                "serialselct"
            )
            .appendField("equals to")
            .appendField(new Blockly.FieldTextInput("Hello"), "input_value");

        this.setOutput(true, "Boolean");
        this.setColour(230);
        this.setTooltip(
            "Check if serial data received matches the specified value"
        );
    },
};

Blockly.Blocks["serial_input_text"] = {
    init: function () {
        // Main input with editable text field
        this.appendDummyInput().appendField(
            new Blockly.FieldTextInput("write txt"),
            "input_value"
        );

        this.setOutput(true, null);
        this.setColour(230);
        this.setTooltip(
            "Check if serial data received matches the specified value"
        );
    },
};

//...........................................................Serial end......................................................................

Blockly.Blocks["wifi"] = {
    init: function () {
        this.appendDummyInput().appendField("Configure Wi-Fi:");
        this.appendDummyInput()
            .appendField("SSID")
            .appendField(new Blockly.FieldTextInput("ssid"), "SSID");
        this.appendDummyInput()
            .appendField("PASSWORD")
            .appendField(new Blockly.FieldTextInput("password"), "PASSWORD");
        this.appendDummyInput()
            .appendField("IP ADDRESS")
            .appendField(new Blockly.FieldTextInput("IP address"), "IPADDRESS");
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(230);
        this.setTooltip("");
        this.setHelpUrl("");
    },
};

Blockly.Blocks["wifi_navigation"] = {
    init: function () {
        this.appendDummyInput().appendField("Configure Wi-Fi:");
        this.appendDummyInput()
            .appendField("SSID")
            .appendField(new Blockly.FieldTextInput("ssid"), "SSID");
        this.appendDummyInput()
            .appendField("PASSWORD")
            .appendField(new Blockly.FieldTextInput("password"), "PASSWORD");
        this.appendDummyInput()
            .appendField("IP ADDRESS")
            .appendField(new Blockly.FieldTextInput("IP address"), "IPADDRESS");
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(230);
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
        this.setColour(300);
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
        this.setColour(300);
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
        this.setColour(300);
        this.setTooltip("");
        this.setHelpUrl("");
    },
};

Blockly.Blocks["morse_key_indicator"] = {
    init: function () {
        this.appendDummyInput().appendField("Morse");
        this.appendDummyInput()
            .appendField("Key")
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
            .appendField("Indicator")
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
        this.setColour(300);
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
        this.setColour(300);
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
        this.setColour(300);
        this.setTooltip("");
        this.setHelpUrl("");
    },
};

Blockly.Blocks["gateway_ip_config"] = {
    init: function () {
        this.appendDummyInput().appendField("Configure Gateway ");
        this.appendDummyInput()
            .appendField("SSID")
            .appendField(new Blockly.FieldTextInput("ssid"), "SSID");
        this.appendDummyInput()
            .appendField("PASSWORD")
            .appendField(new Blockly.FieldTextInput("Password"), "PASSWORD");
        this.appendDummyInput()
            .appendField("IP ")
            .appendField(new Blockly.FieldTextInput("ip"), "IP_ADDRESS");
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(300);
        this.setTooltip("");
        this.setHelpUrl("");
    },
};

//.....................GATE WAY..................................
