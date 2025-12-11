/**
 * @license
 * Copyright 2023 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import * as Blockly from "blockly/core";

//..........................................................DFPlayer start.......................................................................
Blockly.Blocks["init_dfplayer"] = {
    init: function () {
        this.appendDummyInput()
            .appendField("set serial");
        this.appendDummyInput()
            .appendField(new Blockly.FieldDropdown([["1", "1"]]), "serial");
        this.appendDummyInput()
            .appendField("for DFPlayer and use PIN");
        this.appendDummyInput()
            .appendField(new Blockly.FieldDropdown([["IO2", "2"]]), "tx");
        this.appendDummyInput()
            .appendField("as TX and");
        this.appendDummyInput()
            .appendField(new Blockly.FieldDropdown([["IO39", "39"]]), "rx");
        this.appendDummyInput()
            .appendField("as RX");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setStyle('control_blocks');
        this.setTooltip("");
        this.setHelpUrl("https://www.thecubeafrica.com");
    },
};

Blockly.Blocks["set_volume"] = {
    init: function () {
        this.appendDummyInput()
            .appendField("set volume level to ")
            .appendField(new Blockly.FieldNumber(15, 1, 15), "volume");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setStyle('control_blocks');
        this.setTooltip("");
        this.setHelpUrl("https://www.thecubeafrica.com");
    },
};

Blockly.Blocks["play_track_number"] = {
    init: function () {
        this.appendDummyInput()
            .appendField("Play Track number ")
            .appendField(new Blockly.FieldNumber(1, 1, 100), "track");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setStyle('control_blocks');
        this.setTooltip("");
        this.setHelpUrl("https://www.thecubeafrica.com");
    },
};

//...........................................................DFPlayer end......................................................................

Blockly.Blocks["mpu9250"] = {
    init: function () {
        this.appendDummyInput().appendField(
            "Connect MPU9250 Gyroscope/Accelerometer/Magnetic Field  sensor at  SDA  pin and SCL pin"
        );
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setStyle('control_blocks');
        this.setTooltip("");
        this.setHelpUrl("");
    },
};

Blockly.Blocks["ultrasonic_bottom"] = {
    init: function () {
        this.appendDummyInput()
            .appendField("ultrasonic connected ")
            .appendField("FRONT: left");
        this.appendDummyInput()
            .appendField("trig");
        this.appendDummyInput()
            .appendField(
                new Blockly.FieldDropdown([
                    ["IO2", "2"],
                    ["IO4", "4"],
                    ["IO5", "5"],
                    ["IO12", "12"],
                    ["IO13", "13"],
                    ["IO14", "14"],
                    ["IO15", "15"],
                    ["IO16", "16"],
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
                "TRIGFL"
            );
        this.appendDummyInput()
            .appendField("echo");
        this.appendDummyInput()
            .appendField(
                new Blockly.FieldDropdown([
                    ["IO2", "2"],
                    ["IO4", "4"],
                    ["IO5", "5"],
                    ["IO12", "12"],
                    ["IO13", "13"],
                    ["IO14", "14"],
                    ["IO15", "15"],
                    ["IO16", "16"],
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
                "ECHOFL"
            );
        this.appendDummyInput().appendField("center");
        this.appendDummyInput()
            .appendField("trig");
        this.appendDummyInput()
            .appendField(
                new Blockly.FieldDropdown([
                    ["IO2", "2"],
                    ["IO4", "4"],
                    ["IO5", "5"],
                    ["IO12", "12"],
                    ["IO13", "13"],
                    ["IO14", "14"],
                    ["IO15", "15"],
                    ["IO16", "16"],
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
                "TRIGFC"
            );
        this.appendDummyInput()
            .appendField("echo");
        this.appendDummyInput()
            .appendField(
                new Blockly.FieldDropdown([
                    ["IO2", "2"],
                    ["IO4", "4"],
                    ["IO5", "5"],
                    ["IO12", "12"],
                    ["IO13", "13"],
                    ["IO14", "14"],
                    ["IO15", "15"],
                    ["IO16", "16"],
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
                "ECHOFC"
            );
        this.appendDummyInput().appendField("right");
        this.appendDummyInput()
            .appendField("trig");
        this.appendDummyInput()
            .appendField(
                new Blockly.FieldDropdown([
                    ["IO2", "2"],
                    ["IO4", "4"],
                    ["IO5", "5"],
                    ["IO12", "12"],
                    ["IO13", "13"],
                    ["IO14", "14"],
                    ["IO15", "15"],
                    ["IO16", "16"],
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
                "TRIGFR"
            );
        this.appendDummyInput()
            .appendField("echo");
        this.appendDummyInput()
            .appendField(
                new Blockly.FieldDropdown([
                    ["IO2", "2"],
                    ["IO4", "4"],
                    ["IO5", "5"],
                    ["IO12", "12"],
                    ["IO13", "13"],
                    ["IO14", "14"],
                    ["IO15", "15"],
                    ["IO16", "16"],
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
                "ECHOFR"
            );
        this.appendDummyInput().appendField("BACK: Center");
        this.appendDummyInput()
            .appendField("trig");
        this.appendDummyInput()
            .appendField(
                new Blockly.FieldDropdown([
                    ["IO2", "2"],
                    ["IO4", "4"],
                    ["IO5", "5"],
                    ["IO12", "12"],
                    ["IO13", "13"],
                    ["IO14", "14"],
                    ["IO15", "15"],
                    ["IO16", "16"],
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
                "TRIGBC"
            );
        this.appendDummyInput()
            .appendField("echo");
        this.appendDummyInput()
            .appendField(
                new Blockly.FieldDropdown([
                    ["IO2", "2"],
                    ["IO4", "4"],
                    ["IO5", "5"],
                    ["IO12", "12"],
                    ["IO13", "13"],
                    ["IO14", "14"],
                    ["IO15", "15"],
                    ["IO16", "16"],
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
                "ECHOBC"
            );
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setStyle('control_blocks');
        this.setTooltip("");
        this.setHelpUrl("");
    },
};

Blockly.Blocks["send_motor_data"] = {
    init: function () {
        this.appendDummyInput().appendField("send Main Motor Data to Wi-Fi");
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setStyle('control_blocks');
        this.setTooltip("");
        this.setHelpUrl("");
    },
};

Blockly.Blocks["send_top_data"] = {
    init: function () {
        this.appendDummyInput().appendField("send Top Sensor Data to Wi-Fi");
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setStyle('control_blocks');
        this.setTooltip("");
        this.setHelpUrl("");
    },
};

Blockly.Blocks["send_bottom_data"] = {
    init: function () {
        this.appendDummyInput().appendField("send Bottom sensor Data to Wi-Fi");
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setStyle('control_blocks');
        this.setTooltip("");
        this.setHelpUrl("");
    },
};

Blockly.Blocks["middle_motor"] = {
    init: function () {
        this.appendDummyInput().appendField(
            "connect Middle Motors at M4 for left motor and M3 for right motor"
        );
        this.setStyle('control_blocks');
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setTooltip("");
        this.setHelpUrl("");
    },
};

Blockly.Blocks["main_motors"] = {
    init: function () {
        this.appendDummyInput()
            .appendField(
                "connect Main Motors as  FRONT: M4 for left motor, M3 for right motor & BACK: M1 for left motor, M2 for right motor"
            )
            .appendField("");
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setStyle('control_blocks');
        this.setTooltip("");
        this.setHelpUrl("");
    },
};


Blockly.Blocks["ultrasonic_on_top"] = {
    init: function () {
        this.appendDummyInput().appendField("connect ultrasonic sensor on |");
        this.appendDummyInput()
            .appendField("trig");
        this.appendDummyInput()
            .appendField(
                new Blockly.FieldDropdown([
                    ["IO2", "2"],
                    ["IO4", "4"],
                    ["IO5", "5"],
                    ["IO12", "12"],
                    ["IO13", "13"],
                    ["IO14", "14"],
                    ["IO15", "15"],
                    ["IO16", "16"],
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
                "TRIG"
            );
        this.appendDummyInput()
            .appendField("echo");
        this.appendDummyInput()
            .appendField(
                new Blockly.FieldDropdown([
                    ["IO2", "2"],
                    ["IO4", "4"],
                    ["IO5", "5"],
                    ["IO12", "12"],
                    ["IO13", "13"],
                    ["IO14", "14"],
                    ["IO15", "15"],
                    ["IO16", "16"],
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
                "ECHO"
            );
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setStyle('control_blocks');
        this.setTooltip("");
        this.setHelpUrl("");
    },
};

Blockly.Blocks["serial_write"] = {
  init: function () {
    this.appendDummyInput()
      .appendField("send")
      .appendField(new Blockly.FieldTextInput("Hello World"), "data")
      .appendField(" on serial ")
      .appendField(
        new Blockly.FieldDropdown([
          ["0", ""],
          ["1", "1"],
          ["2", "2"],
        ]),
        "serial"
      );
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setStyle('control_blocks');
    this.setTooltip("");
    this.setHelpUrl("");
  },
};

Blockly.Blocks["serial_begin"] = {
    init: function () {
        this.appendDummyInput()
            .appendField("set serial")
            .appendField(
                new Blockly.FieldDropdown([
                    ["0", ""],
                    ["1", "1"],
                    ["2", "2"],
                ]),
                "serial"
            )
            .appendField("baud rate to")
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
                "baud"
            );
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setStyle('control_blocks');
        this.setTooltip("");
        this.setHelpUrl("");
    },
};
Blockly.Blocks["touch_sensor"] = {
    init: function () {
        this.appendDummyInput()
            .appendField("read touch pin")
            .appendField(
                new Blockly.FieldDropdown([
                    ["IO04", "4"],
                    ["IO0", "0"],
                    ["IO02", "2"],
                    ["IO15", "15"],
                    ["IO13", "13"],
                    ["IO12", "12"],
                    ["IO14", "14"],
                    ["IO27", "27"],
                    ["IO33", "33"],
                    ["IO32", "32"],
                ]),
                "pin"
            );
        this.setOutput(true, "Number");
        this.setStyle('control_blocks');
        this.setTooltip("");
        this.setHelpUrl("https://www.thecubeafrica.com");
    },
};

Blockly.Blocks["ultrasonic"] = {
    init: function () {
        this.appendDummyInput().appendField(
            "get ultrasonic sensor distance (cm) |"
        );
        this.appendDummyInput()
            .appendField("trig")
            .appendField(
                new Blockly.FieldDropdown([
                    ["IO2", "2"],
                    ["IO4", "4"],
                    ["IO5", "5"],
                    ["IO12", "12"],
                    ["IO13", "13"],
                    ["IO14", "14"],
                    ["IO15", "15"],
                    ["IO16", "16"],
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
                "TRIG"
            );
        this.appendDummyInput()
            .appendField("echo")
            .appendField(
                new Blockly.FieldDropdown([
                    ["IO2", "2"],
                    ["IO4", "4"],
                    ["IO5", "5"],
                    ["IO12", "12"],
                    ["IO13", "13"],
                    ["IO14", "14"],
                    ["IO15", "15"],
                    ["IO16", "16"],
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
                "ECHO"
            );
        this.setInputsInline(true);
        this.setOutput(true, "Number");
        this.setStyle('control_blocks');
        this.setTooltip("");
        this.setHelpUrl("");
    },
};

Blockly.Blocks["digital_sensor"] = {
    init: function () {
        this.appendDummyInput().appendField("read digital sensor ");
        this.appendDummyInput().appendField(
            new Blockly.FieldDropdown([
                ["PIR", "pir"],
                ["IR(proximity)", "ir"],
                ["Soil moisture", "soilmoisture"],
                ["hall effect/magnetic field", "magnetic_field"],
                ["touch", "touch"],
                ["Generic", "generic"],
            ]),
            "SENSOR"
        );
        this.appendDummyInput()
            .appendField("at");
        this.appendDummyInput()
            .appendField(
                new Blockly.FieldDropdown([
                    ["IO2", "2"],
                    ["IO4", "4"],
                    ["IO5", "5"],
                    ["IO12", "12"],
                    ["IO13", "13"],
                    ["IO14", "14"],
                    ["IO15", "15"],
                    ["IO16", "16"],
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
                "PIN"
            );
        this.setInputsInline(true);
        this.setOutput(true, ["Boolean", "Number"]);
        this.setStyle('control_blocks');
        this.setTooltip("");
        this.setHelpUrl("");
    },
};

Blockly.Blocks["analog_sensor"] = {
    init: function () {
        this.appendDummyInput().appendField("read analog sensor ");
        this.appendDummyInput().appendField(
            new Blockly.FieldDropdown([
                ["light / photoresistor", "ldr"],
                ["raindrop", "rain"],
                ["Soil moisture", "soilmoisture"],
                ["sound / microphone", "sound"],
                ["gas sensor", "gas"],
                ["Generic", "generic"],
            ]),
            "SENSOR"
        );
        this.appendDummyInput()
            .appendField("at");
        this.appendDummyInput()
            .appendField(
                new Blockly.FieldDropdown([
                    ["IO13", "13"],
                    ["IO14", "14"],
                    ["IO26", "26"],
                    ["IO32", "32"],
                    ["IO33", "33"],
                    ["IO34", "34"],
                    ["IO35", "35"],
                    ["IO36", "36"],
                    ["IO39", "39"],
                ]),
                "PIN"
            );
        this.setInputsInline(true);
        this.setOutput(true, "Number");
        this.setStyle('control_blocks');
        this.setTooltip("");
        this.setHelpUrl("");
    },
};

Blockly.Blocks["dht_sensor"] = {
    init: function () {
        this.appendDummyInput().appendField("get");
        this.appendDummyInput().appendField(
            new Blockly.FieldDropdown([
                ["temperature", "Temperature"],
                ["humidity", "Humidity"],
            ]),
            "SENSOR"
        );
        this.appendDummyInput()
            .appendField("from DHT11 sensor at pin");
        this.appendDummyInput()
            .appendField(
                new Blockly.FieldDropdown([
                    ["IO2", "2"],
                    ["IO4", "4"],
                    ["IO5", "5"],
                    ["IO12", "12"],
                    ["IO13", "13"],
                    ["IO14", "14"],
                    ["IO15", "15"],
                    ["IO16", "16"],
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
                "PIN"
            );
        this.setInputsInline(true);
        this.setOutput(true, null);
        this.setStyle('control_blocks');
        this.setTooltip("");
        this.setHelpUrl("");
    },
};

Blockly.Blocks["dht_on_wifi"] = {
    init: function () {
        this.appendDummyInput()
            .appendField("connect DHT11 sensor on pin")
            .appendField(
                new Blockly.FieldDropdown([
                    ["IO2", "2"],
                    ["IO4", "4"],
                    ["IO5", "5"],
                    ["IO12", "12"],
                    ["IO13", "13"],
                    ["IO14", "14"],
                    ["IO15", "15"],
                    ["IO16", "16"],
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
                "PIN"
            );
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setStyle('control_blocks');
        this.setTooltip("");
        this.setHelpUrl("");
    },
};