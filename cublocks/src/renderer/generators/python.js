/**
 * @license
 * Copyright 2023 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { Order } from "blockly/python";

// Export all the code generators for our custom blocks,
// but don't register them with Blockly yet.
// This file has no side effects!
export const forBlock = Object.create(null);

// Block generator for printing text (MicroPython-compatible)
forBlock["print_text"] = function (block, generator) {
    const text = generator.valueToCode(block, "TEXT", Order.NONE) || "''";
    return `print(${text})\n`;
};

//.............................ESP32 start .....................................................

// Block generator for digital_write (ESP32 GPIO control)
forBlock["digital_write"] = function (block, generator) {
    const pin = block.getFieldValue("pin");
    const state = block.getFieldValue("state");
    // Import Pin from machine
    generator.definitions_["Pin"] = "from machine import Pin";
    //set up
    generator.definitions_["pin_" + pin] = `pin${pin} = Pin(${pin}, Pin.OUT)`;

    // Generate MicroPython code
    return `pin${pin}.value(${state})\n`;
};

forBlock["analog_write"] = function (block, generator) {
    const pin = block.getFieldValue("PIN");
    const pwmValue = block.getFieldValue("PWM");

    generator.definitions_["Pin"] = "from machine import Pin, PWM";
    generator.definitions_["pwm_" + pin] = `pwm${pin} = PWM(Pin(${pin}))`;

    const code = `pwm${pin}.duty(${pwmValue})\n`;
    return code;
};

// forBlock['LED_blinking'] = function(block, generator) {
//   const pin = block.getFieldValue('pin');
//   const number_blinking_duration = block.getFieldValue('BLINKING_DURATION');
//   const number_blinking_interval = block.getFieldValue('BLINKING_INTERVAL');

//   // Add imports to definitions
//   generator.definitions_['Pin'] = "from machine import Pin\n";
//   generator.definitions_['import_time'] = "import time\n";

//   // Assemble MicroPython code with proper indentation
//   const code = `
// led = Pin(${pin}, Pin.OUT)
// start_time = time.ticks_ms()
// while time.ticks_diff(time.ticks_ms(), start_time) < ${number_blinking_duration}:
//     led.on()
//     time.sleep_ms(${number_blinking_interval})
//     led.off()
//     time.sleep_ms(${number_blinking_interval})
// led.off()
// while True:
//     pass
// `;
//   return code;
// };

forBlock["digital_read"] = function (block, generator) {
    const pin = block.getFieldValue("pin");
    generator.definitions_["Pin"] = "from machine import Pin";
    generator.definitions_["pin_" + pin] = `pin${pin} = Pin(${pin}, Pin.IN)`;
    const code = `pin${pin}.value()`;
    return [code, generator.ORDER_ATOMIC];
};

forBlock["analog_read"] = function (block, generator) {
    const pin = block.getFieldValue("PIN");

    // Import ADC and Pin modules once
    generator.definitions_["Pin"] = "from machine import Pin, ADC";

    // Initialize ADC for this pin only once
    if (!generator.definitions_["adc_" + pin]) {
        generator.definitions_[
            "adc_" + pin
        ] = `adc${pin} = ADC(Pin(${pin}))\nadc${pin}.width(ADC.WIDTH_12BIT)\nadc${pin}.atten(ADC.ATTN_11DB)`;
        // 12-bit width, full-range voltage (0-3.6V on ESP32)
    }

    // Generate code that reads the analog value
    const code = `adc${pin}.read()`;
    return [code, generator.ORDER_ATOMIC]; // Return as an output value
};

//.............................ESP32 End .....................................................

//.............................Control Start .....................................................
forBlock["delay"] = function (block, generator) {
    const number_name = block.getFieldValue("NAME"); // Get delay value
    generator.definitions_["import_time"] = "import time"; // Ensure 'time' is imported
    const code = "time.sleep(" + number_name + ")\n"; //  seconds
    return code;
};

forBlock["forever_block"] = function (block, generator) {
    // Do while/until loop.
    
    let argument0 = "True";
    let branch = generator.statementToCode(block, "DO");
    branch = generator.addLoopTrap(branch, block) || generator.PASS;
   
    return "while " + argument0 + ":\n" + branch;
};
//.............................Control End .....................................................

//.............................Actuators Start .....................................................

// Run motor connection

forBlock["run_motor"] = function (block, generator) {
    const motorNum = block.getFieldValue("motor_number");
    const direction = block.getFieldValue("motor_direction");
    const speed = block.getFieldValue("speed_value");

    generator.definitions_["import_motor_module"] =
        "from motor_module import L293D";

    if (motorNum == 1) {
        // Ensure motor definition exists
        generator.definitions_[
            `motor${motorNum}_def`
        ] = `motor${motorNum} = L293D(enable_pin=23, in1_pin=13, in2_pin=5)  # Default pins\n`;
    } else if (motorNum == 2) {
        // Ensure motor definition exists
        generator.definitions_[
            `motor${motorNum}_def`
        ] = `motor${motorNum} = L293D(enable_pin=25, in1_pin=19, in2_pin=4)  # Default pins\n`;
    } else if (motorNum == 3) {
        // Ensure motor definition exists
        generator.definitions_[
            `motor${motorNum}_def`
        ] = `motor${motorNum} = L293D(enable_pin=16, in1_pin=12, in2_pin=17)  # Default pins\n`;
    } else {
        // Ensure motor definition exists
        generator.definitions_[
            `motor${motorNum}_def`
        ] = `motor${motorNum} = L293D(enable_pin=27, in1_pin=2, in2_pin=26)  # Default pins\n`;
    }

    // Generate run command
    const code = `motor${motorNum}.run(${speed}, "${direction.toLowerCase()}")`;
    return code + "\n"; // Statement (no Order needed)
};

//stop motor
forBlock["stop_motor"] = function (block, generator) {
    const dropdown_motor_status = block.getFieldValue("motor_status");
    const dropdown_motor_no = block.getFieldValue("motor_no");

    const code = `motor${dropdown_motor_no}.stop_motor()`;
    return code + "\n";
};

forBlock["setting_our_servo"] = function (block, generator) {
    const servoNum = block.getFieldValue("our_servo_set");
    const angle = block.getFieldValue("our_angle_set");

    // Import servo library
    generator.definitions_["import_servo"] =
        "from motor_module import ServoMotor";

    // Create servo definition if not exists
    const servoVar = `servo${servoNum}`;
    generator.definitions_[
        `${servoVar}_def`
    ] = `${servoVar} = ServoMotor(${servoNum})\n`;

    // Generate angle setting code
    const code = `${servoVar}.set_angle(${angle})\n`;
    return code;
};
//.............................Actuators End .....................................................

//.............................Sensors Start .....................................................
//Sensors Category

forBlock["digital_sensor"] = function (block, generator) {
    var dropdown_pin = block.getFieldValue("PIN");

    // Ensure 'machine' module is imported.
    generator.definitions_["import_pin"] = "from machine import Pin";

    // Set pin mode in setup (if not already set).
    generator.definitions_["setup_input_" + dropdown_pin] =
        "digital_sensor_pin" +
        dropdown_pin +
        " = Pin(" +
        dropdown_pin +
        ", Pin.IN)";

    // Generate code to read the pin state.
    var code = "digital_sensor_pin" + dropdown_pin + ".value()";
    return [code, Order.ATOMIC];
};

forBlock["analog_sensor"] = function (block, generator) {
    var dropdown_pin = block.getFieldValue("PIN");

    // Ensure 'machine' module is imported.
    generator.definitions_["import_pin"] = "from machine import Pin";
    generator.definitions_["import_adc"] = "from machine import ADC";

    // Set pin mode for ADC in setup (if not already set).
    generator.definitions_["setup_adc_" + dropdown_pin] =
        "adc_pin" + dropdown_pin + " = ADC(Pin(" + dropdown_pin + "))";
    generator.definitions_["setup_adc_config_atten_"] =
        "adc_pin" + dropdown_pin + ".atten(ADC.ATTN_11DB)"; // Set attenuation for better range (0-3.3V)
    generator.definitions_["setup_adc_config_resolution_"] =
        "adc_pin" + dropdown_pin + ".width(ADC.WIDTH_10BIT)"; // Set resolution to 10 bits (0-1023)

    // Generate code to read the analog value.
    var code = "adc_pin" + dropdown_pin + ".read()"; // Read the analog value
    return [code, Order.ATOMIC];
};

forBlock["touch_sensor"] = function (block, generator) {
    var dropdown_pin = block.getFieldValue("pin");

    // Ensure 'machine' module is imported.
    generator.definitions_["import_touchpad"] = "from machine import TouchPad";

    generator.definitions_["import_pin"] = "from machine import Pin";

    // Set pin mode for ADC in setup (if not already set).
    generator.definitions_["setup_touch_" + dropdown_pin] =
        "touch" + dropdown_pin + " = TouchPad(Pin(" + dropdown_pin + "))";

    // Generate code to read the analog value.
    var code = "touch" + dropdown_pin + ".read()"; // Read the analog value
    return [code, Order.ATOMIC];
};

//.............................Sensors End .....................................................

//.............................Communication Start .....................................................
forBlock["init_serial"] = function (block, generator) {
    var dropdown_port = block.getFieldValue("serial");
    var dropdown_baudrate = block.getFieldValue("baudrate");
    var dropdown_tx = block.getFieldValue("tx");
    var dropdown_rx = block.getFieldValue("rx");

    // Ensure 'machine' module is imported.
    generator.definitions_["import_uart"] = "from machine import UART";

    // Set pin mode in setup (if not already set).
    generator.definitions_["setup_uart_" + dropdown_port] =
        "uart" +
        dropdown_port +
        " = UART(" +
        dropdown_port +
        ", baudrate = " +
        dropdown_baudrate +
        ", tx = " +
        dropdown_tx +
        ", rx = " +
        dropdown_rx +
        " )";

    // Set the pin state in the loop.
    var code = "\n";
    return code;
};

forBlock["serial_write"] = function (block, generator) {
    var dropdown_serialselct = block.getFieldValue("serialselct");
    var value_serialInput = block.getFieldValue("serialInput");

    // Set the PWM duty cycle.
    var code =
        "uart" +
        dropdown_serialselct +
        ".write('" +
        value_serialInput +
        "\\n')\n";
    return code;
};

forBlock["serial_check"] = function (block) {
    // Get the selected button from the dropdown
    var dropdown_serialselct = block.getFieldValue("serialselct");

    // Generate the button check code
    const code = `uart${dropdown_serialselct}.any()`;
    return [code, Order.ATOMIC];
};

forBlock["serial_read"] = function (block) {
    var dropdown_serialselct = block.getFieldValue("serialselct");

    // Generate code to read the analog value.
    var code = "uart" + dropdown_serialselct + ".read().decode('utf-8')"; // Read the analog value
    return [code, Order.ATOMIC];
};

forBlock["serial_input_text"] = function (block) {
    // Get the selected button from the dropdown
    var input_value = block.getFieldValue("input_value");

    // Generate the button check code
    const code = input_value;
    return [code, Order.ATOMIC];
};

forBlock["serial_input_equals"] = function (block) {
    var dropdown_serialselct = block.getFieldValue("serialselct");
    var input_value = block.getFieldValue("input_value");

    // Generate code to read the analog value.
    var code =
        "uart" +
        dropdown_serialselct +
        ".read().decode('utf-8') == " +
        "'" +
        input_value +
        "'"; // Read the analog value
    return [code, Order.ATOMIC];
};

//.............................Communication End .....................................................

//.............................Link Start .....................................................

//Bluetooth Connection
forBlock["ble_name"] = function (block, generator) {
    const bleName = block.getFieldValue("BLE");

    // Import the LinkBLE module
    generator.definitions_["import_link_module"] =
        "from link_module import LinkBLE";
    generator.definitions_["ble_name_def_"] = `ble = LinkBLE("${bleName}")\n`;
    // Create the BLE instance initialization code
    const code = `print("BLE Initialized")\n`;
    return code;
};

//Brightness Control
forBlock["brightness_control"] = function (block, generator) {
    // Import the BrightnessControl module
    generator.definitions_["import_brightness_module"] =
        "from brightness_module import BrightnessControl";
    generator.definitions_["brightness_control_def_"] =
        "brightness = BrightnessControl(ble)\n";
    // Create the brightness control initialization and main loop
    // Assumes 'ble' variable is available from the ble_name block
    const code = `brightness.update()\n`;
    return code;
};

//Gamepad Control

forBlock["gamepad_control"] = function (block, generator) {
    // Import the GamepadControl module
    generator.definitions_["import_gamepad_module"] =
        "from gamepadmult_module import GamepadControl";
    generator.definitions_["gamepad_control_def_"] =
        "gamepad = GamepadControl(ble)\n";

    // Get the selected button from the dropdown
    const button = block.getFieldValue("gamepadControl");

    // Create the gamepad control instance (in setup)
    generator.definitions_["setup_gamepad"] = "";

    // Generate the button check code
    const code = `gamepad.is_pressed("${button}")`;
    return [code, Order.ATOMIC];
};

// Generator for send_to_terminal
forBlock["send_to_terminal"] = function (block, generator) {
    const message = block.getFieldValue("MESSAGE");
    generator.definitions_["import_terminal"] =
        "from terminal_module import Terminal"; // Ensure 'time' is imported
    // Set pin mode in setup (if not already set).
    generator.definitions_["setup_trminal"] = "terminal = Terminal(ble)";

    var code = "terminal.send('" + message + "')\n"; //  seconds

    return code;
};

// Generator for is_data_from_terminal
forBlock["terminal_input_equals"] = function (block, generator) {
    const inputValue = block.getFieldValue("INPUT_VALUE");
    generator.definitions_["import_terminal"] =
        "from terminal_module import Terminal"; // Ensure 'time' is imported
    // Set pin mode in setup (if not already set).
    generator.definitions_["setup_trminal"] = "terminal = Terminal(ble)";

    // Generate comparison code
    const code = `terminal.get_message() == ${JSON.stringify(inputValue)}`;
    return [code, Order.ATOMIC];
};

// Generator for get_data_from_terminal
forBlock["get_data_from_terminal"] = function (block, generator) {
    generator.definitions_["import_terminal"] =
        "from terminal_module import Terminal"; // Ensure 'time' is imported
    // Set pin mode in setup (if not already set).
    generator.definitions_["setup_trminal"] = "terminal = Terminal(ble)";

    const code = "terminal.get_message()";
    return [code, Order.ATOMIC];
};

//.............................Link End .....................................................

//.............................XXX Start .....................................................

//.............................XX End .....................................................

//.............................XX Start .....................................................

//.............................XX End .....................................................
