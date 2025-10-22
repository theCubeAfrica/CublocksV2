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
    generator.definitions_['Pin'] = 'from machine import Pin';
//set up
    generator.definitions_['pin_'+pin] = `pin${pin} = Pin(${pin}, Pin.OUT)`;
    
    // Generate MicroPython code
    return `pin${pin}.value(${state})\n`;
};

forBlock['LED_blinking'] = function(block, generator) {
  const pin = block.getFieldValue('pin');
  const number_blinking_duration = block.getFieldValue('BLINKING_DURATION');
  const number_blinking_interval = block.getFieldValue('BLINKING_INTERVAL');

  // Add imports to definitions
  generator.definitions_['Pin'] = "from machine import Pin\n";
  generator.definitions_['import_time'] = "import time\n";

  // Assemble MicroPython code with proper indentation
  const code = `
led = Pin(${pin}, Pin.OUT)
start_time = time.ticks_ms()
while time.ticks_diff(time.ticks_ms(), start_time) < ${number_blinking_duration}:
    led.on()
    time.sleep_ms(${number_blinking_interval})
    led.off()
    time.sleep_ms(${number_blinking_interval})
led.off()
while True:
    pass
`;
  return code;
};

//.............................ESP32 End .....................................................