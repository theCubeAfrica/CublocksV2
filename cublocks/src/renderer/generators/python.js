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
