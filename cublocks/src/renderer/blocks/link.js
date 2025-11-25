// blockly-extensions.js
// (Provided block definitions for Link category)
// Place this file where your build picks up custom Blockly block definitions.

import * as Blockly from "blockly/core";

/**
 * Bluetooth and Link-related blocks
 */

// Bluetooth Name
Blockly.Blocks["ble_name"] = {
    init: function () {
        this.appendDummyInput("bleName")
            .appendField(
                new Blockly.FieldImage(
                    "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iIzI5NzllMyIgZD0iTTE0LjY1LDEzLjA4TDExLjUsMTBIMTdWM0g3TDMuNSw2LjUsNywxMFYxN0gxMVYxMy4wOEwxNC42NSwxN0gxN1YxMEwxNC42NSwxMy4wOFoiLz48Y2lyY2xlIGZpbGw9IiMyOTc5ZTMiIGN4PSI3LjUiIGN5PSIxNi41IiByPSIxLjUiLz48Y2lyY2xlIGZpbGw9IiMyOTc5ZTMiIGN4PSIxNi41IiBjeT0iNy41IiByPSIxLjUiLz48L3N2Zz4=",
                    30,
                    30,
                    { alt: "", flipRtl: "FALSE" }
                )
            )
            .appendField("Set Bluetooth name to")
            .appendField(new Blockly.FieldTextInput("ESP32BLE"), "BLE");

        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setTooltip("Give your robot a cool Bluetooth name!");
        this.setHelpUrl("https://thecubeafrica.com/contact");
        this.setStyle('control_blocks');
    },
};

// Brightness Control
Blockly.Blocks["brightness_control"] = {
    init: function () {
        this.appendDummyInput("ledEnable")
            .appendField(
                new Blockly.FieldImage(
                    "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iI2ZmYzEwNyIgZD0iTTEyLDJBOSw5IDAgMCwwIDMsMTFBOSw5IDAgMCwwIDEyLDIyQTksOSAwIDAsMCAyMSwxMUE5LDkgMCAwLDAgMTIsMloiLz48cGF0aCBmaWxsPSIjZmZlYmMyIiBkPSJNMTIsMkE5LDkgMCAwLDAgMywxMUE5LDkgMCAwLDAgMTIsMjJNOSw5IDAgMCwxIDMsMTFBOSw5IDAgMCwxIDEyLDJaIi8+PC9zdmc+",
                    30,
                    30,
                    { alt: "", flipRtl: "FALSE" }
                )
            )
            .appendField("Magic Light Control");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setTooltip("Make lights brighter or dimmer!");
        this.setHelpUrl("https://thecubeafrica.com/contact");
        this.setStyle('control_blocks');
    },
};

// Gamepad Control (boolean output)
Blockly.Blocks["gamepad_control"] = {
    init: function () {
        this.appendDummyInput()
            .appendField(
                new Blockly.FieldImage(
                    "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iI2E0NWZmZiIgZD0iTTE3LDVIMkEyLDIgMCAwLDAsMCw3VjE5QTIsMiAwIDAsMCAyLDIxSDE3QTIsMiAwIDAsMCAxOSwxOVY3QTIsMiAwIDAsMCAxNyw1TTQsMTlIM1YxOEg0VjE5TTQsMTdIM3YtMUg0VjE3TTYsMTlINVYxOEg2VjE5TTYsMTdINVYxNkg2VjE3TTQsMTVIM3YtMUg0VjE1TTYsMTVINVYxNEg2VjE1TTgsMTlIN1YxOEg4VjE5TTgsMTdIN1YxNkg4VjE3TTE3LDE5SDlWMTVIMTdWMTlNMTMsMTNIMTFWMTFIMTNWMTNNMTUsMTNIMTRWMTFIMTVWMTNNMTcsMTNIMTZWMTFIMTdWMTNNMTMsMTVIMTFWMTRIMTNWMTVNMTUsMTVIMTRWMTRIMTVWMTVNMTcsMTVIMTZWMTRIMTdWMTVNMTMsMTdIMTFWMThIMTNWMTdNMTUsMTdIMTRWMThIMTVWMTdNMTcsMTdIMTZWMThIMTdWMTdNMTMsMTlIMTFWMjBIMTNWMTlNMTUsMTlIMTRWMjBIMTVWMTlNMTcsMTlIMTZWMjBIMTdWMTlNMTMsMTFIMTFWMTBIMTNWMTFNMTUsMTFIMTRWMTBIMTVWMTFNMTcsMTFIMTZWMTBIMTdWMTFNMTMsOUMxMyw4LjQ1IDEyLjU1LDggMTIsOFMxMSw4LjQ1IDExLDlWMTFIMTNWOVoiLz48L3N2Zz4=",
                    30,
                    30,
                    { alt: "", flipRtl: "FALSE" }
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
        this.setStyle('control_blocks');
        this.setTooltip("Gamepad Control Initializing");
        this.setHelpUrl("https://www.thecubeafrica.com/contact");
    },
};

// Send to terminal block
Blockly.Blocks["send_to_terminal"] = {
    init: function () {
        this.appendDummyInput()
            .appendField("Send")
            .appendField(new Blockly.FieldTextInput("Hello"), "MESSAGE")
            .appendField("to terminal");
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setStyle('control_blocks');
        this.setTooltip("Send text or numbers to the terminal");
        this.setHelpUrl("");
    },
};

Blockly.Blocks["terminal_input_equals"] = {
    init: function () {
        this.appendDummyInput()
            .appendField("Is data from terminal equals to")
            .appendField(new Blockly.FieldTextInput("Hello"), "INPUT_VALUE");

        this.setOutput(true, "Boolean");
        this.setStyle('control_blocks');
        this.setTooltip("Check if terminal input matches the specified value");
    },
};

Blockly.Blocks["get_data_from_terminal"] = {
    init: function () {
        this.appendDummyInput().appendField("Get data from terminal");
        this.setOutput(true, null);
        this.setStyle('control_blocks');
        this.setTooltip("Read a data from terminal input");
        this.setHelpUrl("");
    },
};