//the language generator

const Blockly = require("blockly"); // Import Blockly

const micropyGenerator = new Blockly.Generator("MICROPY"); // call the Blockly.Generator constructor, passing in the generator's name and storing the result.

/**
 * List of illegal variable names.
 * This is not intended to be a security feature.  Blockly is 100% client-side,
 * so bypassing this list is trivial.  This is intended to prevent users from
 * accidentally clobbering a built-in object or function.
 * @private
 */
micropyGenerator.addReservedWords(
  // MicroPython built-in keywords and functions
  "import,from,as,pass,break,continue,return,if,elif,else,for,while,try,except,finally,with,lambda,def,class,global,nonlocal,assert,del,raise,yield,not,and,or,is,in,None,True,False," +
    // MicroPython modules
    "machine,utime,time,sys,os,random,ujson,json,re,math,network,select," +
    // MicroPython specific functions
    "print,input,len,range,open,enumerate,zip,sorted,map,filter,reduce,any,all,sum,max,min,abs,pow,round,hex,oct,bin,type,id,isinstance,issubclass,dir,vars,locals,globals,exec,eval,super," +
    // MicroPython-specific machine functions
    "Pin,ADC,PWM,I2C,SPI,UART,Timer,WDT,RTC,SoftI2C,SoftSPI,reset,unique_id,freq,mem_free,mem_alloc"
);

//declare a new enum called Order for Operator precedence rule

const Order = {
  ATOMIC: 0, // 0, "", True, False, None, variables, function calls
  UNARY_PREFIX: 1, // -expr, +expr, ~expr, not expr
  EXPONENTIATION: 2, // **
  MULTIPLICATIVE: 3, // *, /, //, %
  ADDITIVE: 4, // +, -
  SHIFT: 5, // <<, >>
  BITWISE_AND: 6, // &
  BITWISE_XOR: 7, // ^
  BITWISE_OR: 8, // |
  RELATIONAL: 9, // <, <=, >, >=, is, is not, in, not in
  EQUALITY: 10, // ==, !=
  LOGICAL_AND: 11, // and
  LOGICAL_OR: 12, // or
  CONDITIONAL: 13, // if else (ternary-like in Python)
  ASSIGNMENT: 14, // =, +=, -=, *=, /=, //=, %=, &=, |=, ^=, <<=, >>=
  COMMA: 15, // (used in tuple unpacking, function calls)
  NONE: 99, // Default precedence for statements
};

/**
 * List of outer-inner pairings that do NOT require parentheses.
 * @type {!Array.<!Array.<number>>}
 */
micropyGenerator.ORDER_OVERRIDES = [
  // (foo())[0] -> foo()[0]
  [Order.ATOMIC, Order.MEMBER],
  // (foo())() -> foo()()
  [Order.ATOMIC, Order.FUNCTION_CALL],
  // (foo.bar).baz -> foo.bar.baz
  // (foo.bar)[0] -> foo.bar[0]
  // (foo[0]).bar -> foo[0].bar
  // (foo[0])[1] -> foo[0][1]
  [Order.MEMBER, Order.MEMBER],
  // (foo.bar)() -> foo.bar()
  // (foo[0])() -> foo[0]()
  [Order.MEMBER, Order.FUNCTION_CALL],
  // not (not foo) -> not not foo
  [Order.UNARY_PREFIX, Order.UNARY_PREFIX],
  // a * (b * c) -> a * b * c
  [Order.MULTIPLICATIVE, Order.MULTIPLICATIVE],
  // a + (b + c) -> a + b + c
  [Order.ADDITIVE, Order.ADDITIVE],
  // a and (b and c) -> a and b and c
  [Order.LOGICAL_AND, Order.LOGICAL_AND],
  // a or (b or c) -> a or b or c
  [Order.LOGICAL_OR, Order.LOGICAL_OR],
];

/**
 * Naked values are top-level blocks with outputs that aren't plugged into
 * anything. In Python, expressions that aren't assigned should be printed.
 * @param {string} line Line of generated code.
 * @return {string} Legal line of code.
 */
micropyGenerator.scrubNakedValue = function (line) {
  return "print(" + line + ")\n";
};

/**
 * Encode a string as a properly escaped MicroPython string, complete with quotes.
 * @param {string} string Text to encode.
 * @return {string} MicroPython string.
 * @private
 */
micropyGenerator.quote_ = function (string) {
  string = string
    .replace(/\\/g, "\\\\") // Escape backslashes
    .replace(/\n/g, "\\n") // Escape newlines
    .replace(/'/g, "\\'"); // Escape single quotes
  return "'" + string + "'";
};

/*The scrub_ function
The scrub_ function is called on every block from blockToCode. It takes in three arguments:

block is the current block.
code is the code generated for this block, which includes code from all attached value blocks.
opt_thisOnly is an optional boolean. If true, code should be generated for this block but no
 subsequent blocks.
By default, scrub_ simply returns the passed-in code. 
A common pattern is to override the function to also generate code
 for any blocks that follow the current block in a stack. */

/**
 * Common tasks for generating Arduino from blocks.
 * Handles comments for the specified block and any connected value blocks.
 * Calls any statements following this block.
 * @param {!Blockly.Block} block The current block.
 * @param {string} code The Arduino code created for this block.
 * @param {boolean=} opt_thisOnly True to generate code for only this statement.
 * @return {string} Arduino code with comments and subsequent blocks added.
 * @private
 */
/*
micropyGenerator.scrub_ = function (block, code, opt_thisOnly) {
    if (code === null) {
        // Block has handled code generation itself.
        return '';
    }
    var commentCode = '';
    // Only collect comments for blocks that aren't inline.
    if (!block.outputConnection || !block.outputConnection.targetConnection) {
        // Collect comment for this block.
        var comment = block.getCommentText();
        if (comment) {
            commentCode += micropyGenerator.prefixLines(comment, '// ') + '\n';
        }
        // Collect comments for all value arguments.
        // Don't collect comments for nested statements.
        for (var x = 0; x < block.inputList.length; x++) {
            if (block.inputList[x].type == Blockly.INPUT_VALUE) {
                var childBlock = block.inputList[x].connection.targetBlock();
                if (childBlock) {
                    var comment = micropyGenerator.allNestedComments(childBlock);
                    if (comment) {
                        commentCode += micropyGenerator.prefixLines(comment, '// ');
                    }
                }
            }
        }
    }
    var nextBlock = block.nextConnection && block.nextConnection.targetBlock();
    var nextCode = micropyGenerator.blockToCode(nextBlock);
    return commentCode + code + nextCode;
};

*/
/**
 * Common tasks for generating MicroPython from blocks.
 * Handles comments for the specified block and any connected value blocks.
 * Calls any statements following this block.
 * @param {!Blockly.Block} block The current block.
 * @param {string} code The MicroPython code created for this block.
 * @param {boolean=} opt_thisOnly True to generate code for only this statement.
 * @return {string} MicroPython code with comments and subsequent blocks added.
 * @private
 */
micropyGenerator.scrub_ = function (block, code, opt_thisOnly) {
  if (!code) {
    // Block has handled code generation itself.
    return "";
  }

  var commentCode = "";

  // Only collect comments for blocks that aren't inline expressions.
  if (!block.outputConnection || !block.outputConnection.targetConnection) {
    // Collect comment for this block.
    var comment = block.getCommentText();
    if (comment) {
      commentCode += micropyGenerator.prefixLines(comment, "# ") + "\n";
    }

    // Collect comments for all value arguments.
    // Don't collect comments for nested statements.
    for (var i = 0; i < block.inputList.length; i++) {
      if (block.inputList[i].type == Blockly.INPUT_VALUE) {
        var childBlock = block.inputList[i].connection.targetBlock();
        if (childBlock) {
          var nestedComment = micropyGenerator.allNestedComments(childBlock);
          if (nestedComment) {
            commentCode += micropyGenerator.prefixLines(nestedComment, "# ");
          }
        }
      }
    }
  }

  // Generate code for the next block in the stack.
  var nextBlock = block.nextConnection && block.nextConnection.targetBlock();
  var nextCode = opt_thisOnly ? "" : micropyGenerator.blockToCode(nextBlock);

  return commentCode + code + nextCode;
};

/*
  //Blocks code generator for each blocks
    micropyGenerator.forBlock['digital_write'] = function (block) {
    var dropdown_pin = block.getFieldValue('pin');
    var dropdown_stat = block.getFieldValue('state');
    var ds18b20_pin = 6;
    micropyGenerator.setups_['setup_output_' + dropdown_pin] = 'pinMode(' + dropdown_pin + ', OUTPUT);';
    micropyGenerator.includes_['ds18b20_include'] = '#include <OneWire.h>';
    micropyGenerator.definitions_['ds18b20_def_' + ds18b20_pin] = 'OneWire ds18b20(' + ds18b20_pin + '); // connected on pin' + ds18b20_pin + ' (a 4.7k resistor needed)'
    micropyGenerator.userFunctions_['ds18b20_temp'] =
	'float dstemp(byte addr[]) {\n'
	+ '   byte data[12],i;\n'
	+ '   ds18b20.reset();\n'
    + '   ds18b20.select(addr);\n'
    + '   ds18b20.write(0x44,0);//start conversion\n'
    + '   delay(1000);     // maybe 750ms is enough, maybe not  \n'
    + '   ds18b20.reset();\n'
    + '   ds18b20.select(addr);    \n'
    + '   ds18b20.write(0xBE);         // Read Scratchpad\n'
    + '   for ( i = 0; i < 9; i++) {           // we need 9 bytes\n'
    + '     data[i] = ds18b20.read();\n'
    + '   }\n'
    + '   int16_t raw = (data[1] << 8) | data[0];\n'
    + '   byte cfg = (data[4] & 0x60);\n'
    + '   if (cfg == 0x00) raw = raw & ~7;  // 9 bit resolution, 93.75 ms\n'
    + '     else if (cfg == 0x20) raw = raw & ~3; // 10 bit res, 187.5 ms\n'
    + '       else if (cfg == 0x40) raw = raw & ~1; // 11 bit res, 375 ms\n'
    + '   return (float)raw / 16.0;\n'
	+ '}';
    var code = 'digitalWrite(' + dropdown_pin + ', ' + dropdown_stat + ');\n';
    return code;
};

*/
//Blocks code generator for each blocks

/*
micropyGenerator.forBlock['setup_loop'] = function (block, generator) {
    var branch = generator.statementToCode(this, 'DO');
    var loop = generator.statementToCode(this, 'LOOP');
    
    // MicroPython doesn't use 'INFINITE_LOOP_TRAP' directly, so no need for this part here.
    // We just use the standard 'while True:' for an infinite loop in MicroPython.
    
    // Prepare the code for the setup function.
    var setup_key = micropyGenerator.variableDB_.getDistinctName('base_setup', Blockly.Variables.NAME_TYPE);
    micropyGenerator.setups_[setup_key] = branch;

    // Prepare the infinite loop (while True) for the main loop.
    var code = 'while True:\n' + loop.replace(/\n/g, '\n  ');  // Indentation for Python inside the loop
    
    return code;
};
  */
micropyGenerator.forBlock["setup_loop"] = function (block, generator) {
  // Generate code for the 'DO' block (setup) without indentation
  var branch = generator.statementToCode(this, "DO");
  branch = branch.replace(/^  /gm, ""); // Remove any indentation for setup

  // Generate code for the 'LOOP' block
  var loop = generator.statementToCode(this, "LOOP");

  // Ensure the first block in the loop is indented, but subsequent ones are not indented further
  var lines = loop.split("\n");
  var indentedLoop = lines
    .map((line, index) => {
      if (index === 0) {
        return "" + line; // Indent the first line
      } else {
        return line; // Do not indent subsequent lines
      }
    })
    .join("\n");

  // Store the 'DO' block code (setup) without indentation
  var setup_key = micropyGenerator.variableDB_.getDistinctName(
    "base_setup",
    Blockly.Variables.NAME_TYPE
  );
  micropyGenerator.setups_[setup_key] = branch;

  // Return the loop code with the correct indentation
  return "while True:\n" + indentedLoop;
};

micropyGenerator.forBlock["delay"] = function (block, generator) {
  var number_name = block.getFieldValue("NAME"); // Get delay value
  micropyGenerator.includes_["import_time"] = "import time"; // Ensure 'time' is imported
  var code = "time.sleep(" + number_name + ")\n"; //  seconds
  return code;
};

// Generator for send_to_terminal
micropyGenerator.forBlock["send_to_terminal"] = function (block) {
  const message = block.getFieldValue("MESSAGE");
  micropyGenerator.includes_["import_terminal"] =
    "from terminal_module import Terminal"; // Ensure 'time' is imported
  // Set pin mode in setup (if not already set).
  micropyGenerator.setups_["setup_trminal"] = "terminal = Terminal(ble)";

  var code = "terminal.send('" + message + "')\n"; //  seconds

  return code;
};

// Generator for is_data_from_terminal
micropyGenerator.forBlock["terminal_input_equals"] = function (block) {
  const inputValue = block.getFieldValue("INPUT_VALUE");
  micropyGenerator.includes_["import_terminal"] =
    "from terminal_module import Terminal"; // Ensure 'time' is imported
  // Set pin mode in setup (if not already set).
  micropyGenerator.setups_["setup_trminal"] = "terminal = Terminal(ble)";

  // Generate comparison code
  const code = `terminal.get_message() == ${JSON.stringify(inputValue)}`;
  return [code, Order.ATOMIC];
};

// Generator for get_data_from_terminal
micropyGenerator.forBlock["get_data_from_terminal"] = function (block) {
  micropyGenerator.includes_["import_terminal"] =
    "from terminal_module import Terminal"; // Ensure 'time' is imported
  // Set pin mode in setup (if not already set).
  micropyGenerator.setups_["setup_trminal"] = "terminal = Terminal(ble)";

  const code = "terminal.get_message()";
  return [code, Order.ATOMIC];
};

micropyGenerator.forBlock["digital_write"] = function (block) {
  var dropdown_pin = block.getFieldValue("pin");
  var dropdown_stat = block.getFieldValue("state");

  // Ensure 'machine' module is imported.
  micropyGenerator.includes_["import_pin"] = "from machine import Pin";

  // Set pin mode in setup (if not already set).
  micropyGenerator.setups_["setup_output_" + dropdown_pin] =
    "pin" + dropdown_pin + " = Pin(" + dropdown_pin + ", Pin.OUT)";

  // Set the pin state in the loop.
  var code = "pin" + dropdown_pin + ".value(" + dropdown_stat + ")\n";
  return code;
};
micropyGenerator.forBlock["digital_read"] = function (block) {
  var dropdown_pin = block.getFieldValue("pin");

  // Ensure 'machine' module is imported.
  micropyGenerator.includes_["import_pin"] = "from machine import Pin";

  // Set pin mode in setup (if not already set).
  micropyGenerator.setups_["setup_input_" + dropdown_pin] =
    "pin" + dropdown_pin + " = Pin(" + dropdown_pin + ", Pin.IN)";

  // Generate code to read the pin state.
  var code = "pin" + dropdown_pin + ".value()";
  return [code, Order.ATOMIC];
};
micropyGenerator.forBlock["analog_write"] = function (block) {
  var dropdown_pin = block.getFieldValue("pin");
  var value_num = block.getFieldValue("pwm");

  // Ensure 'machine' module is imported.
  micropyGenerator.includes_["import_pin"] = "from machine import Pin";

  // Set pin mode in setup (if not already set).
  micropyGenerator.setups_["setup_pwm_" + dropdown_pin] =
    "pwm" + dropdown_pin + " = Pin(" + dropdown_pin + ", Pin.PWM)";

  // Set the PWM duty cycle.
  var code = "pwm" + dropdown_pin + ".duty(" + value_num + ")\n";
  return code;
};

micropyGenerator.forBlock["analog_read"] = function (block) {
  var dropdown_pin = block.getFieldValue("pin");

  // Ensure 'machine' module is imported.
  micropyGenerator.includes_["import_pin"] = "from machine import Pin";

  // Set pin mode for ADC in setup (if not already set).
  micropyGenerator.setups_["setup_adc_" + dropdown_pin] =
    "adc" + dropdown_pin + " = Pin(" + dropdown_pin + ", Pin.ADC)";

  // Generate code to read the analog value.
  var code = "adc" + dropdown_pin + ".read()"; // Read the analog value
  return [code, Order.ATOMIC];
};

//.............................................................................................
//Sensors Category

micropyGenerator.forBlock["digital_sensor"] = function (block) {
  var dropdown_pin = block.getFieldValue("PIN");

  // Ensure 'machine' module is imported.
  micropyGenerator.includes_["import_pin"] = "from machine import Pin";

  // Set pin mode in setup (if not already set).
  micropyGenerator.setups_["setup_input_" + dropdown_pin] =
    "digital_sensor_pin" +
    dropdown_pin +
    " = Pin(" +
    dropdown_pin +
    ", Pin.IN)";

  // Generate code to read the pin state.
  var code = "digital_sensor_pin" + dropdown_pin + ".value()";
  return [code, Order.ATOMIC];
};

micropyGenerator.forBlock["analog_sensor"] = function (block) {
  var dropdown_pin = block.getFieldValue("PIN");

  // Ensure 'machine' module is imported.
  micropyGenerator.includes_["import_pin"] = "from machine import Pin";
  micropyGenerator.includes_["import_adc"] = "from machine import ADC";

  // Set pin mode for ADC in setup (if not already set).
  micropyGenerator.setups_["setup_adc_" + dropdown_pin] =
    "adc_pin" + dropdown_pin + " = ADC(Pin(" + dropdown_pin + "))";
  micropyGenerator.setups_["setup_adc_config_atten_"] =
    "adc_pin" + dropdown_pin + ".atten(ADC.ATTN_11DB)"; // Set attenuation for better range (0-3.3V)
  micropyGenerator.setups_["setup_adc_config_resolution_"] =
    "adc_pin" + dropdown_pin + ".width(ADC.WIDTH_10BIT)"; // Set resolution to 10 bits (0-1023)

  // Generate code to read the analog value.
  var code = "adc_pin" + dropdown_pin + ".read()"; // Read the analog value
  return [code, Order.ATOMIC];
};

micropyGenerator.forBlock["touch_sensor"] = function (block) {
  var dropdown_pin = block.getFieldValue("pin");

  // Ensure 'machine' module is imported.
  micropyGenerator.includes_["import_touchpad"] =
    "from machine import TouchPad";

  micropyGenerator.includes_["import_pin"] = "from machine import Pin";

  // Set pin mode for ADC in setup (if not already set).
  micropyGenerator.setups_["setup_touch_" + dropdown_pin] =
    "touch" + dropdown_pin + " = TouchPad(Pin(" + dropdown_pin + "))";

  // Generate code to read the analog value.
  var code = "touch" + dropdown_pin + ".read()"; // Read the analog value
  return [code, Order.ATOMIC];
};

//............................................................................................

//LINK Category

//Bluetooth Connection
micropyGenerator.forBlock["ble_name"] = function (block) {
  const bleName = block.getFieldValue("BLE");

  // Import the LinkBLE module
  micropyGenerator.includes_["import_link_module"] =
    "from link_module import LinkBLE";
  micropyGenerator.definitions_[
    "ble_name_def_"
  ] = `ble = LinkBLE("${bleName}")\n`;
  // Create the BLE instance initialization code
  const code = `print("BLE Initialized")\n`;
  return code;
};

//Brightness Control
micropyGenerator.forBlock["brightness_control"] = function (block) {
  // Import the BrightnessControl module
  micropyGenerator.includes_["import_brightness_module"] =
    "from brightness_module import BrightnessControl";
  micropyGenerator.definitions_["brightness_control_def_"] =
    "brightness = BrightnessControl(ble)\n";
  // Create the brightness control initialization and main loop
  // Assumes 'ble' variable is available from the ble_name block
  const code = `brightness.update()\n`;
  return code;
};

//Gamepad Control

micropyGenerator.forBlock["gamepad_control"] = function (block) {
  // Import the GamepadControl module
  micropyGenerator.includes_["import_gamepad_module"] =
    "from gamepadmult_module import GamepadControl";
  micropyGenerator.definitions_["gamepad_control_def_"] =
    "gamepad = GamepadControl(ble)\n";

  // Get the selected button from the dropdown
  const button = block.getFieldValue("gamepadControl");

  // Create the gamepad control instance (in setup)
  micropyGenerator.setups_["setup_gamepad"] = "";

  // Generate the button check code
  const code = `gamepad.is_pressed("${button}")`;
  return [code, Order.ATOMIC];
};

//.................................................................................................
//........................................serial start................................................
micropyGenerator.forBlock["init_serial"] = function (block) {
  var dropdown_port = block.getFieldValue("serial");
  var dropdown_baudrate = block.getFieldValue("baudrate");
  var dropdown_tx = block.getFieldValue("tx");
  var dropdown_rx = block.getFieldValue("rx");

  // Ensure 'machine' module is imported.
  micropyGenerator.includes_["import_uart"] = "from machine import UART";

  // Set pin mode in setup (if not already set).
  micropyGenerator.setups_["setup_uart_" + dropdown_port] =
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

micropyGenerator.forBlock["serial_write"] = function (block) {
  var dropdown_serialselct = block.getFieldValue("serialselct");
  var value_serialInput = block.getFieldValue("serialInput");

  // Set the PWM duty cycle.
  var code =
    "uart" + dropdown_serialselct + ".write('" + value_serialInput + "\\n')\n";
  return code;
};

micropyGenerator.forBlock["serial_check"] = function (block) {
  // Get the selected button from the dropdown
  var dropdown_serialselct = block.getFieldValue("serialselct");

  // Generate the button check code
  const code = `uart${dropdown_serialselct}.any()`;
  return [code, Order.ATOMIC];
};

micropyGenerator.forBlock["serial_read"] = function (block) {
  var dropdown_serialselct = block.getFieldValue("serialselct");

  // Generate code to read the analog value.
  var code = "uart" + dropdown_serialselct + ".read().decode('utf-8')"; // Read the analog value
  return [code, Order.ATOMIC];
};

micropyGenerator.forBlock["serial_input_text"] = function (block) {
  // Get the selected button from the dropdown
  var input_value = block.getFieldValue("input_value");

  // Generate the button check code
  const code = input_value;
  return [code, Order.ATOMIC];
};

micropyGenerator.forBlock["serial_input_equals"] = function (block) {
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
//.........................................serial end.................................................

//........................................DFPlayer start................................................
micropyGenerator.forBlock["init_dfplayer"] = function (block) {
  var dropdown_port = block.getFieldValue("serial");

  var dropdown_tx = block.getFieldValue("tx");
  var dropdown_rx = block.getFieldValue("rx");

  // Ensure 'machine' module is imported.
  micropyGenerator.includes_["import_dfplayermini"] =
    "from dfplayermini_module import Player";

  // Set pin mode in setup (if not already set).
  micropyGenerator.setups_["setup_dfplayer_" + dropdown_port] =
    "music" +
    " = Player(serial_port=" +
    dropdown_port +
    ", pin_TX = " +
    dropdown_tx +
    ", pin_RX= " +
    dropdown_rx +
    " )";

  // Set the pin state in the loop.
  var code = "\n";
  return code;
};

micropyGenerator.forBlock["set_volume"] = function (block) {
  var value_num = block.getFieldValue("volume");

  // Set the PWM duty cycle.
  var code = "music" + ".volume(" + value_num + ")\n";
  return code;
};

micropyGenerator.forBlock["play_track_number"] = function (block) {
  var value_num = block.getFieldValue("track");

  // Set the PWM duty cycle.
  var code = "music" + ".play(" + value_num + ")\n";
  return code;
};

//.........................................DFPlayer end.................................................

//Start of Actuators
//................................................................................................

//motor connection

micropyGenerator.forBlock["motor_connect"] = function (block) {
  const motorNum = block.getFieldValue("connectMotor");
  const dir1Pin = block.getFieldValue("dirOne");
  const dir2Pin = block.getFieldValue("dirTwo");
  const speedPin = block.getFieldValue("motorSpeed");

  // Import motor module
  micropyGenerator.includes_["import_motor_module"] =
    "from motor_module import L293D";

  // Create motor initialization code
  const motorVar = `motor${motorNum}`;
  const code = `${motorVar} = L293D(enable_pin=${speedPin}, in1_pin=${dir1Pin}, in2_pin=${dir2Pin})\n`;

  return code;
};

// Run motor connection

micropyGenerator.forBlock["run_motor"] = function (block) {
  const motorNum = block.getFieldValue("motor_number");
  const direction = block.getFieldValue("motor_direction");
  const speed = block.getFieldValue("speed_value");

  micropyGenerator.includes_["import_motor_module"] =
    "from motor_module import L293D";

  if (motorNum == 1) {
    // Ensure motor definition exists
    micropyGenerator.definitions_[
      `motor${motorNum}_def`
    ] = `motor${motorNum} = L293D(enable_pin=23, in1_pin=13, in2_pin=5)  # Default pins\n`;
  } else if (motorNum == 2) {
    // Ensure motor definition exists
    micropyGenerator.definitions_[
      `motor${motorNum}_def`
    ] = `motor${motorNum} = L293D(enable_pin=25, in1_pin=19, in2_pin=4)  # Default pins\n`;
  } else if (motorNum == 3) {
    // Ensure motor definition exists
    micropyGenerator.definitions_[
      `motor${motorNum}_def`
    ] = `motor${motorNum} = L293D(enable_pin=16, in1_pin=12, in2_pin=17)  # Default pins\n`;
  } else {
    // Ensure motor definition exists
    micropyGenerator.definitions_[
      `motor${motorNum}_def`
    ] = `motor${motorNum} = L293D(enable_pin=27, in1_pin=2, in2_pin=26)  # Default pins\n`;
  }

  // Generate run command
  const code = `motor${motorNum}.run(${speed}, "${direction.toLowerCase()}")`;
  return code + "\n"; // Statement (no Order needed)
};

//stop motor
micropyGenerator.forBlock["stop_motor"] = function (block) {
  const dropdown_motor_status = block.getFieldValue("motor_status");
  const dropdown_motor_no = block.getFieldValue("motor_no");

  const code = `motor${dropdown_motor_no}.stop_motor()`;
  return code + "\n";
};

micropyGenerator.forBlock["setting_our_servo"] = function (block) {
  const servoNum = block.getFieldValue("our_servo_set");
  const angle = block.getFieldValue("our_angle_set");

  // Import servo library
  micropyGenerator.includes_["import_servo"] =
    "from motor_module import ServoMotor";

  // Create servo definition if not exists
  const servoVar = `servo${servoNum}`;
  micropyGenerator.definitions_[
    `${servoVar}_def`
  ] = `${servoVar} = ServoMotor(${servoNum})\n`;

  // Generate angle setting code
  const code = `${servoVar}.set_angle(${angle})\n`;
  return code;
};

//...................................................................................................

micropyGenerator.forBlock["controls_if"] = function (block) {
  // If/elseif/else condition.
  var n = 0;
  var code = "",
    branchCode,
    conditionCode;
  do {
    // Get the condition for the 'if' or 'elseif'
    conditionCode =
      micropyGenerator.valueToCode(block, "IF" + n, Order.NONE) || "False"; // 'false' -> 'False' for MicroPython
    branchCode = micropyGenerator.statementToCode(block, "DO" + n);

    // Ensure correct indentation in the branch code (indent inside blocks)
    branchCode = branchCode.replace(/^/gm, ""); // Add indentation for Python

    // Add condition and the corresponding code block
    code += (n > 0 ? "el" : "") + "if " + conditionCode + ":\n" + branchCode;

    ++n;
  } while (block.getInput("IF" + n));

  // Handle the 'else' case in the if/else chain
  if (block.getInput("ELSE")) {
    branchCode = micropyGenerator.statementToCode(block, "ELSE");

    // Indent the else block
    branchCode = branchCode.replace(/^/gm, ""); // Add indentation for Python

    // Add the 'else' block at the end without indenting 'else'
    code += "else:\n" + branchCode;
  }

  return code + "\n";
};

//..................................................................................................

micropyGenerator.forBlock["logic_compare"] = function (block) {
  // Comparison operator.
  var OPERATORS = {
    EQ: "==", // Equal to
    NEQ: "!=", // Not equal to
    LT: "<", // Less than
    LTE: "<=", // Less than or equal to
    GT: ">", // Greater than
    GTE: ">=", // Greater than or equal to
  };

  var operator = OPERATORS[block.getFieldValue("OP")]; // Get the operator
  var order =
    operator == "==" || operator == "!=" ? Order.EQUALITY : Order.RELATIONAL; // Determine order based on operator

  // Get the two arguments to compare
  var argument0 = micropyGenerator.valueToCode(block, "A", order) || "0";
  var argument1 = micropyGenerator.valueToCode(block, "B", order) || "0";

  // Construct the comparison code
  var code = argument0 + " " + operator + " " + argument1;

  return [code, order]; // Return the code and order
};

micropyGenerator.forBlock["logic_operation"] = function (block) {
  // Operations 'and', 'or'.
  var operator = block.getFieldValue("OP") == "AND" ? "and" : "or"; // Change '&&' to 'and' and '||' to 'or'
  var order = operator == "and" ? Order.LOGICAL_AND : Order.LOGICAL_OR; // Use correct order based on the operator

  var argument0 = micropyGenerator.valueToCode(block, "A", order);
  var argument1 = micropyGenerator.valueToCode(block, "B", order);

  if (!argument0 && !argument1) {
    // If there are no arguments, the return value is False
    argument0 = "False";
    argument1 = "False";
  } else {
    // Single missing arguments have no effect on the return value.
    var defaultArgument = operator == "and" ? "True" : "False";
    if (!argument0) {
      argument0 = defaultArgument;
    }
    if (!argument1) {
      argument1 = defaultArgument;
    }
  }

  var code = argument0 + " " + operator + " " + argument1; // Construct the logical operation

  return [code, order]; // Return the code and the order
};

micropyGenerator.forBlock["logic_negate"] = function (block) {
  // Negation.
  var order = Order.UNARY_PREFIX;
  var argument0 = micropyGenerator.valueToCode(block, "BOOL", order) || "False"; // Default to 'False' if no value is provided
  var code = "not " + argument0; // Use 'not' for negation in MicroPython
  return [code, order];
};

micropyGenerator.forBlock["logic_boolean"] = function (block) {
  // Boolean values True and False.
  var code = block.getFieldValue("BOOL") == "TRUE" ? "True" : "False"; // Use Python's True/False
  return [code, Order.ATOMIC];
};

micropyGenerator.forBlock["logic_null"] = function (block) {
  // Null data type.
  return ["None", Order.ATOMIC]; // Replace 'null' with 'None' in Python
};

micropyGenerator.forBlock["logic_ternary"] = function (block) {
  // Ternary operator.
  var value_if =
    micropyGenerator.valueToCode(block, "IF", Order.CONDITIONAL) || "False";
  var value_then =
    micropyGenerator.valueToCode(block, "THEN", Order.CONDITIONAL) || "None";
  var value_else =
    micropyGenerator.valueToCode(block, "ELSE", Order.CONDITIONAL) || "None";
  var code = value_then + " if " + value_if + " else " + value_else; // Python ternary syntax
  return [code, Order.CONDITIONAL];
};

micropyGenerator.forBlock["controls_switch"] = function (block) {
  // switch/var/case/do/default function (converted to if-elif-else for Python)
  var n = 0;
  var switchvar = micropyGenerator.variableDB_.getName(
    this.getFieldValue("SWVAR"),
    Blockly.Variables.NAME_TYPE
  );
  var argument =
    micropyGenerator.valueToCode(this, "CASE" + n, Order.NONE) || "None";
  var branch = micropyGenerator.statementToCode(this, "DO" + n);
  var code = "if " + switchvar + " == " + argument + ":\n" + branch + "\n";
  for (n = 1; n <= this.casebreakCount_; n++) {
    argument =
      micropyGenerator.valueToCode(this, "CASE" + n, Order.NONE) || "None";
    branch = micropyGenerator.statementToCode(this, "DO" + n);
    code += "elif " + switchvar + " == " + argument + ":\n" + branch + "\n";
  }
  if (this.defaultCount_) {
    branch = micropyGenerator.statementToCode(this, "DEFAULT");
    code += "else:\n" + branch + "\n";
  }
  return code;
};

//.....................................................................................................

micropyGenerator.forBlock["controls_repeat_ext"] = function (block) {
  // Repeat n times.
  if (block.getField("TIMES")) {
    // Internal number.
    var repeats = String(Number(block.getFieldValue("TIMES")));
  } else {
    // External number.
    var repeats =
      micropyGenerator.valueToCode(block, "TIMES", Order.ASSIGNMENT) || "0";
  }
  var branch = micropyGenerator.statementToCode(block, "DO");
  branch = micropyGenerator.addLoopTrap(branch, block.id);
  var code = "";
  var loopVar = micropyGenerator.variableDB_.getDistinctName(
    "count",
    Blockly.Variables.NAME_TYPE
  );
  var endVar = repeats;
  if (!repeats.match(/^\w+$/) && !Blockly.isNumber(repeats)) {
    var endVar = micropyGenerator.variableDB_.getDistinctName(
      "repeat_end",
      Blockly.Variables.NAME_TYPE
    );
    code += "int " + endVar + " = " + repeats + ";\n";
  }
  code +=
    "for " + loopVar + " in range(" + endVar + "): " + "\n" + branch + "\n";
  return code;
};

micropyGenerator.forBlock["controls_repeat"] =
  micropyGenerator.forBlock["controls_repeat_ext"];

micropyGenerator.forBlock["controls_whileUntil"] = function (block) {
  // Do while/until loop.
  var argument0 =
    micropyGenerator.valueToCode(this, "BOOL", Order.NONE) || "false";
  var branch = micropyGenerator.statementToCode(this, "DO");
  if (micropyGenerator.INFINITE_LOOP_TRAP) {
    branch =
      micropyGenerator.INFINITE_LOOP_TRAP.replace(/%1/g, "'" + this.id + "'") +
      branch;
  }
  if (this.getFieldValue("MODE") == "UNTIL") {
    if (!argument0.match(/^\w+$/)) {
      argument0 = "(" + argument0 + ")";
    }
    argument0 = "!" + argument0;
  }
  return "while (" + argument0 + ") {\n" + branch + "}\n";
};

micropyGenerator.forBlock["controls_for"] = function (block) {
  // For loop.
  var variable0 = micropyGenerator.variableDB_.getName(
    block.getFieldValue("VAR"),
    micropyGenerator.NAME_TYPE
  );
  var argument0 =
    micropyGenerator.valueToCode(block, "FROM", Order.ASSIGNMENT) || "0";
  var argument1 =
    micropyGenerator.valueToCode(block, "TO", Order.ASSIGNMENT) || "0";
  var increment =
    micropyGenerator.valueToCode(block, "BY", Order.ASSIGNMENT) || "1";
  var branch = micropyGenerator.statementToCode(block, "DO");
  branch = micropyGenerator.addLoopTrap(branch, block.id);
  var code;
  if (
    Blockly.isNumber(argument0) &&
    Blockly.isNumber(argument1) &&
    Blockly.isNumber(increment)
  ) {
    // All arguments are simple numbers.
    var up = parseFloat(argument0) <= parseFloat(argument1);
    code =
      "for (int " +
      variable0 +
      " = " +
      argument0 +
      "; " +
      variable0 +
      (up ? " <= " : " >= ") +
      argument1 +
      "; " +
      variable0;
    var step = Math.abs(parseFloat(increment));
    if (step == 1) {
      code += up ? "++" : "--";
    } else {
      code += (up ? " += " : " -= ") + step;
    }
    code += ") {\n" + branch + "}\n";
  } else {
    code = "";
    // Cache non-trivial values to variables to prevent repeated look-ups.
    var startVar = argument0;
    if (!argument0.match(/^\w+$/) && !Blockly.isNumber(argument0)) {
      startVar = micropyGenerator.variableDB_.getDistinctName(
        variable0 + "_start",
        Blockly.Variables.NAME_TYPE
      );
      code += "var " + startVar + " = " + argument0 + ";\n";
    }
    var endVar = argument1;
    if (!argument1.match(/^\w+$/) && !Blockly.isNumber(argument1)) {
      var endVar = micropyGenerator.variableDB_.getDistinctName(
        variable0 + "_end",
        Blockly.Variables.NAME_TYPE
      );
      code += "var " + endVar + " = " + argument1 + ";\n";
    }
    // Determine loop direction at start, in case one of the bounds
    // changes during loop execution.
    var incVar = micropyGenerator.variableDB_.getDistinctName(
      variable0 + "_inc",
      Blockly.Variables.NAME_TYPE
    );
    code += "var " + incVar + " = ";
    if (Blockly.isNumber(increment)) {
      code += Math.abs(increment) + ";\n";
    } else {
      code += "Math.abs(" + increment + ");\n";
    }
    code += "if (" + startVar + " > " + endVar + ") {\n";
    code += Blockly.Arduino.INDENT + incVar + " = -" + incVar + ";\n";
    code += "}\n";
    code +=
      "for (" +
      variable0 +
      " = " +
      startVar +
      "; " +
      incVar +
      " >= 0 ? " +
      variable0 +
      " <= " +
      endVar +
      " : " +
      variable0 +
      " >= " +
      endVar +
      "; " +
      variable0 +
      " += " +
      incVar +
      ") {\n" +
      branch +
      "}\n";
  }
  return code;
};

micropyGenerator.forBlock["controls_forEach"] = function (block) {
  // For each loop.
  var variable0 = micropyGenerator.variableDB_.getName(
    block.getFieldValue("VAR"),
    Blockly.Variables.NAME_TYPE
  );
  var argument0 =
    micropyGenerator.valueToCode(block, "LIST", Order.ASSIGNMENT) || "[]";
  var branch = micropyGenerator.statementToCode(block, "DO");
  branch = micropyGenerator.addLoopTrap(branch, block.id);
  var code = "";
  // Cache non-trivial values to variables to prevent repeated look-ups.
  var listVar = argument0;
  if (!argument0.match(/^\w+$/)) {
    listVar = micropyGenerator.variableDB_.getDistinctName(
      variable0 + "_list",
      Blockly.Variables.NAME_TYPE
    );
    code += "var " + listVar + " = " + argument0 + ";\n";
  }
  var indexVar = micropyGenerator.variableDB_.getDistinctName(
    variable0 + "_index",
    Blockly.Variables.NAME_TYPE
  );
  branch =
    micropyGenerator.INDENT +
    variable0 +
    " = " +
    listVar +
    "[" +
    indexVar +
    "];\n" +
    branch;
  code += "for (var " + indexVar + " in " + listVar + ") {\n" + branch + "}\n";
  return code;
};

micropyGenerator.forBlock["controls_flow_statements"] = function (block) {
  // Flow statements: continue, break.
  switch (block.getFieldValue("FLOW")) {
    case "BREAK":
      return "break;\n";
    case "CONTINUE":
      return "continue;\n";
  }
  throw "Unknown flow statement.";
};

//.....................................................................................................

micropyGenerator.forBlock["math_number"] = function (block) {
  // Numeric value.
  var code = parseFloat(block.getFieldValue("NUM"));
  var order = code >= 0 ? Order.ATOMIC : Order.UNARY_NEGATION;
  return [code, order];
};

micropyGenerator.forBlock["math_arithmetic"] = function (block) {
  // Basic arithmetic operators, and power.
  var OPERATORS = {
    ADD: [" + ", Order.ADDITIVE],
    MINUS: [" - ", Order.ADDITIVE],
    MULTIPLY: [" * ", Order.MULTIPLICATIVE],
    DIVIDE: [" / ", Order.MULTIPLICATIVE],
    POWER: [null, Order.NONE], // Handle power separately.
  };
  var mode = block.getFieldValue("OP");
  var tuple = OPERATORS[mode];
  var operator = tuple[0];
  var order = tuple[1];
  var argument0 = micropyGenerator.valueToCode(block, "A", order) || "0";
  var argument1 = micropyGenerator.valueToCode(block, "B", order) || "0";
  var code;
  // Power in MicroPython uses the ** operator.
  if (!operator) {
    code = argument0 + " ** " + argument1; // Use ** for power in MicroPython.
    return [code, Order.UNARY_POSTFIX];
  }
  code = argument0 + operator + argument1;
  return [code, order];
};

micropyGenerator.forBlock["math_single"] = function (block) {
  // Math operators with single operand.
  var operator = block.getFieldValue("OP");
  var code;
  var arg;
  if (operator === "NEG") {
    // Negation is a special case given its different operator precedence.
    arg = micropyGenerator.valueToCode(block, "NUM", Order.UNARY_PREFIX) || "0";
    if (arg[0] == "-") {
      arg = " " + arg;
    }
    code = "-" + arg;
    return [code, Order.UNARY_PREFIX];
  }
  if (operator === "SIN" || operator === "COS" || operator === "TAN") {
    arg =
      micropyGenerator.valueToCode(block, "NUM", Order.MULTIPLICATIVE) || "0";
  } else {
    arg = micropyGenerator.valueToCode(block, "NUM", Order.NONE) || "0";
  }
  // Handle cases for various functions
  switch (operator) {
    case "ABS":
      code = "abs(" + arg + ")";
      break;
    case "ROOT":
      code = "sqrt(" + arg + ")";
      break;
    case "POW10":
      code = "10 ** " + arg;
      break;
    case "SIN":
      code = "math.sin(" + arg + ")"; // Ensure math is imported
      break;
    case "COS":
      code = "math.cos(" + arg + ")"; // Ensure math is imported
      break;
    case "TAN":
      code = "math.tan(" + arg + ")"; // Ensure math is imported
      break;
    default:
      throw "Unknown math operator: " + operator;
  }
  return [code, Order.ATOMIC];
};

micropyGenerator.forBlock["math_constant"] = function (block) {
  // Constants: PI, E, the Golden Ratio, sqrt(2), 1/sqrt(2), INFINITY.
  var CONSTANTS = {
    PI: ["math.pi", Order.MEMBER], // Ensure math is imported
    GOLDEN_RATIO: ["(1 + math.sqrt(5)) / 2", Order.MEMBER],
    SQRT2: ["math.sqrt(2)", Order.MEMBER],
    SQRT1_2: ["math.sqrt(1/2)", Order.MEMBER],
  };
  return CONSTANTS[block.getFieldValue("CONSTANT")];
};

micropyGenerator.forBlock["math_number_property"] = function (block) {
  // Check if a number is even, odd, prime, whole, positive, or negative
  // or if it is divisible by certain number. Returns true or false.
  var number_to_check =
    micropyGenerator.valueToCode(this, "NUMBER_TO_CHECK", Order.MEMBER) || "0";
  var dropdown_property = this.getFieldValue("PROPERTY");
  var code;
  if (dropdown_property == "PRIME") {
    // Prime is a special case as it is not a one-liner test.
    var functionName = micropyGenerator.provideFunction_("math_isPrime", [
      "def " + micropyGenerator.FUNCTION_NAME_PLACEHOLDER_ + "(n):",
      "  if n == 2 or n == 3:",
      "    return True",
      "  if n <= 1 or n % 1 != 0 or n % 2 == 0 or n % 3 == 0:",
      "    return False",
      "  for x in range(6, int(n ** 0.5) + 1, 6):",
      "    if n % (x - 1) == 0 or n % (x + 1) == 0:",
      "      return False",
      "  return True",
    ]);
    code = functionName + "(" + number_to_check + ")";
    return [code, Order.FUNCTION_CALL];
  }
  switch (dropdown_property) {
    case "EVEN":
      code = number_to_check + " % 2 == 0";
      break;
    case "ODD":
      code = number_to_check + " % 2 == 1";
      break;
    case "WHOLE":
      code = number_to_check + " % 1 == 0";
      break;
    case "POSITIVE":
      code = number_to_check + " > 0";
      break;
    case "NEGATIVE":
      code = number_to_check + " < 0";
      break;
    case "DIVISIBLE_BY":
      var divisor =
        micropyGenerator.valueToCode(this, "DIVISOR", Order.MEMBER) || "0";
      code = number_to_check + " % " + divisor + " == 0";
      break;
  }
  return [code, Order.EQUALITY];
};

micropyGenerator.forBlock["math_change"] = function (block) {
  // Add to a variable in place.
  var argument0 =
    micropyGenerator.valueToCode(block, "DELTA", Order.ADDITION) || "0";
  var varName = micropyGenerator.variableDB_.getName(
    block.getFieldValue("VAR"),
    Blockly.Variables.NAME_TYPE
  );
  return (
    varName +
    " = (" +
    varName +
    " if isinstance(" +
    varName +
    ", (int, float)) else 0) + " +
    argument0 +
    "\n"
  );
};

micropyGenerator.forBlock["math_trig"] =
  micropyGenerator.forBlock["math_single"];

micropyGenerator.forBlock["math_modulo"] = function (block) {
  // Remainder computation.
  var argument0 =
    micropyGenerator.valueToCode(block, "DIVIDEND", Order.MEMBER) || "0";
  var argument1 =
    micropyGenerator.valueToCode(block, "DIVISOR", Order.MEMBER) || "0";
  var code = argument0 + " % " + argument1;
  return [code, Order.MEMBER];
};

micropyGenerator.forBlock["math_random_int"] = function (block) {
  // Random integer between [X] and [Y].
  var argument0 =
    micropyGenerator.valueToCode(block, "FROM", Order.COMMA) || "0";
  var argument1 = micropyGenerator.valueToCode(block, "TO", Order.COMMA) || "0";
  var functionName = micropyGenerator.provideFunction_("mathRandomInt", [
    "def " + micropyGenerator.FUNCTION_NAME_PLACEHOLDER_ + "(a, b):",
    "  if a > b:",
    "    a, b = b, a", // Swap a and b to ensure a is smaller.
    "  return random.randint(a, b)",
  ]);
  var code = functionName + "(" + argument0 + ", " + argument1 + ")";
  return [code, Order.FUNCTION_CALL];
};

//.....................................................................................................

micropyGenerator.forBlock["procedures_defreturn"] = function (block) {
  // Define a procedure with a return value in MicroPython format.
  var funcName = micropyGenerator.variableDB_.getName(
    block.getFieldValue("NAME"),
    Blockly.Procedures.NAME_TYPE
  );
  var branch = micropyGenerator.statementToCode(block, "STACK");

  if (micropyGenerator.STATEMENT_PREFIX) {
    var id = block.id.replace(/\$/g, "$$$$"); // Issue 251.
    branch =
      micropyGenerator.prefixLines(
        micropyGenerator.STATEMENT_PREFIX.replace(/%1/g, "'" + id + "'"),
        micropyGenerator.INDENT
      ) + branch;
  }
  if (micropyGenerator.INFINITE_LOOP_TRAP) {
    branch =
      micropyGenerator.INFINITE_LOOP_TRAP.replace(/%1/g, "'" + block.id + "'") +
      branch;
  }

  // Getting the return value.
  var returnValue =
    micropyGenerator.valueToCode(block, "RETURN", Order.NONE) || "";

  if (returnValue) {
    returnValue = micropyGenerator.INDENT + "return " + returnValue + "\n";
  }

  // Collect the arguments
  var args = [];
  for (var i = 0; i < block.arguments_.length; i++) {
    args[i] = micropyGenerator.variableDB_.getName(
      block.arguments_[i],
      Blockly.Variables.NAME_TYPE
    );
  }

  // Generate the function definition
  var code =
    "def " + funcName + "(" + args.join(", ") + "):\n" + branch + returnValue;

  code = micropyGenerator.scrub_(block, code);

  // Add the function definition to the list of definitions
  micropyGenerator.definitions_["%" + funcName] = code;
  return null;
};

// Defining a procedure without a return value uses the same generator as
// a procedure with a return value.
micropyGenerator.forBlock["procedures_defnoreturn"] =
  micropyGenerator.forBlock["procedures_defreturn"];

micropyGenerator.forBlock["procedures_callreturn"] = function (block) {
  // Call a procedure with a return value.
  var funcName = micropyGenerator.variableDB_.getName(
    block.getFieldValue("NAME"),
    Blockly.Procedures.NAME_TYPE
  );
  var args = [];
  for (var i = 0; i < block.arguments_.length; i++) {
    args[i] =
      micropyGenerator.valueToCode(block, "ARG" + i, Order.COMMA) || "None"; // Use 'None' instead of 'null'
  }
  var code = funcName + "(" + args.join(", ") + ")";
  return [code, Order.FUNCTION_CALL];
};

micropyGenerator.forBlock["procedures_callnoreturn"] = function (block) {
  // Call a procedure with no return value.
  var funcName = micropyGenerator.variableDB_.getName(
    block.getFieldValue("NAME"),
    Blockly.Procedures.NAME_TYPE
  );
  var args = [];
  for (var i = 0; i < block.arguments_.length; i++) {
    args[i] =
      micropyGenerator.valueToCode(block, "ARG" + i, Order.COMMA) || "None"; // Use 'None' instead of 'null'
  }
  var code = funcName + "(" + args.join(", ") + ")"; // MicroPython call
  return code;
};

micropyGenerator.forBlock["procedures_ifreturn"] = function (block) {
  // Conditionally return value from a procedure.
  var condition =
    micropyGenerator.valueToCode(block, "CONDITION", Order.NONE) || "False"; // Use 'False' in Python
  var code = "if " + condition + ":\n"; // Python-style 'if'
  if (block.hasReturnValue_) {
    var value =
      micropyGenerator.valueToCode(block, "VALUE", Order.NONE) || "None"; // Use 'None' in Python
    code += micropyGenerator.INDENT + "return " + value + "\n";
  } else {
    code += micropyGenerator.INDENT + "return\n"; // Return without value
  }
  return code;
};

//.....................................................................................................
module.exports = {
  //  export any values or functions
  micropyGenerator,
};
