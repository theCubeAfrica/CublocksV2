/**
 * CLEAN CONSOLIDATED BLOCKLY → MICROPYTHON GENERATOR
 * Compact Production Style — No duplicate imports, no redundant definitions
 */

import { Order } from "../../../node_modules/blockly/dist/python_compressed.js";
const config = require("../../../config/default");

export const forBlock = Object.create(null);

/* ---------------------------------------------------
   INTERNAL HELPERS
--------------------------------------------------- */

// Track which machine imports are needed
const machineImports = new Set();

// Consolidated machine import helper
function addMachineImport(gen, ...components) {
  components.forEach(c => machineImports.add(c));
  const imports = Array.from(machineImports).sort().join(", ");
  gen.definitions_["import_machine"] = `from machine import ${imports}`;
}

// Safe import helper (for non-machine imports)
function addImport(gen, key, code) {
  if (!gen.definitions_[key]) gen.definitions_[key] = code;
}

// Safe setup helper
function addSetup(gen, key, code) {
  if (!gen.definitions_[key]) gen.definitions_[key] = code;
}

/* ---------------------------------------------------
   BASIC PRINT
--------------------------------------------------- */
forBlock["print_text"] = function (block, generator) {
  const text = generator.valueToCode(block, "TEXT", Order.NONE) || "''";
  return `print(${text})\n`;
};

// SIMPLE SAY BLOCK
forBlock["say"] = function (block, generator) {
  const message = block.getFieldValue("MESSAGE");
  return `print("${message}", end="")\nprint()\n`;
};

// PRINT VARIABLE BLOCK
forBlock["print_variable"] = function (block, generator) {
  const varName = block.getFieldValue("VAR_NAME");
  return `print(${varName})\n`;
};

// FORMATTED PRINT BLOCK
forBlock["print_formatted"] = function (block, generator) {
  const label = block.getFieldValue("LABEL");
  const varName = block.getFieldValue("VAR_NAME");
  const unit = block.getFieldValue("UNIT");
  return `print("${label}" + str(${varName}) + "${unit}")\n`;
};

/* ---------------------------------------------------
   CUSTOM OPERATORS
--------------------------------------------------- */
// Number input
forBlock["custom_number"] = function (block, gen) {
  const number = block.getFieldValue('NUM');
  return [number, Order.ATOMIC];
};

// Math arithmetic
forBlock["custom_math_arithmetic"] = function (block, gen) {
  const operators = {
    'ADD': [' + ', Order.ADDITIVE],
    'SUBTRACT': [' - ', Order.ADDITIVE],
    'MULTIPLY': [' * ', Order.MULTIPLICATIVE],
    'DIVIDE': [' / ', Order.MULTIPLICATIVE]
  };
  const op = block.getFieldValue('OP');
  const tuple = operators[op];
  const order = tuple[1];
  const a = gen.valueToCode(block, 'A', order) || '0';
  const b = gen.valueToCode(block, 'B', order) || '0';
  const code = a + tuple[0] + b;
  return [code, order];
};

// Logic compare
forBlock["custom_logic_compare"] = function (block, gen) {
  const operators = {
    'EQ': ' == ',
    'NEQ': ' != ',
    'LT': ' < ',
    'LTE': ' <= ',
    'GT': ' > ',
    'GTE': ' >= '
  };
  const op = block.getFieldValue('OP');
  const operator = operators[op];
  const a = gen.valueToCode(block, 'A', Order.RELATIONAL) || '0';
  const b = gen.valueToCode(block, 'B', Order.RELATIONAL) || '0';
  const code = a + operator + b;
  return [code, Order.RELATIONAL];
};

// Logic operation (AND/OR)
forBlock["custom_logic_operation"] = function (block, gen) {
  const op = block.getFieldValue('OP');
  const operator = op === 'AND' ? ' and ' : ' or ';
  const order = op === 'AND' ? Order.LOGICAL_AND : Order.LOGICAL_OR;
  const a = gen.valueToCode(block, 'A', order) || 'False';
  const b = gen.valueToCode(block, 'B', order) || 'False';
  const code = a + operator + b;
  return [code, order];
};

// Logic NOT
forBlock["custom_logic_not"] = function (block, gen) {
  const value = gen.valueToCode(block, 'BOOL', Order.LOGICAL_NOT) || 'False';
  const code = 'not ' + value;
  return [code, Order.LOGICAL_NOT];
};

// Boolean value
forBlock["custom_logic_boolean"] = function (block, gen) {
  const value = block.getFieldValue('BOOL') === 'TRUE' ? 'True' : 'False';
  return [value, Order.ATOMIC];
};

// Math modulo
forBlock["custom_math_modulo"] = function (block, gen) {
  const dividend = gen.valueToCode(block, 'DIVIDEND', Order.MULTIPLICATIVE) || '0';
  const divisor = gen.valueToCode(block, 'DIVISOR', Order.MULTIPLICATIVE) || '1';
  const code = dividend + ' % ' + divisor;
  return [code, Order.MULTIPLICATIVE];
};

// Random integer
forBlock["custom_math_random_int"] = function (block, gen) {
  const from = gen.valueToCode(block, 'FROM', Order.NONE) || '0';
  const to = gen.valueToCode(block, 'TO', Order.NONE) || '100';
  addImport(gen, 'import_random', 'import random');
  const code = `random.randint(${from}, ${to})`;
  return [code, Order.FUNCTION_CALL];
};

// Random bit (0 or 1)
forBlock["custom_math_random_bit"] = function (block, gen) {
  addImport(gen, 'import_random', 'import random');
  const code = `random.getrandbits(1)`;
  return [code, Order.FUNCTION_CALL];
};

// Math round
forBlock["custom_math_round"] = function (block, gen) {
  const num = gen.valueToCode(block, 'NUM', Order.NONE) || '0';
  const op = block.getFieldValue('OP');
  let code;
  if (op === 'ROUND') {
    code = `round(${num})`;
  } else if (op === 'ROUNDUP') {
    addImport(gen, 'import_math', 'import math');
    code = `math.ceil(${num})`;
  } else { // ROUNDDOWN
    addImport(gen, 'import_math', 'import math');
    code = `math.floor(${num})`;
  }
  return [code, Order.FUNCTION_CALL];
};

/* ---------------------------------------------------
   CUSTOM VARIABLES
--------------------------------------------------- */
// Variable getter
forBlock["custom_variable_get"] = function (block, gen) {
  const varName = block.getFieldValue('VAR');
  return [varName, Order.ATOMIC];
};

// Variable setter
forBlock["custom_variable_set"] = function (block, gen) {
  const varName = block.getFieldValue('VAR');
  const value = gen.valueToCode(block, 'VALUE', Order.NONE) || '0';
  return `${varName} = ${value}\n`;
};

// Variable change
forBlock["custom_variable_change"] = function (block, gen) {
  const varName = block.getFieldValue('VAR');
  const delta = gen.valueToCode(block, 'DELTA', Order.ADDITIVE) || '1';
  return `${varName} += ${delta}\n`;
};

/* ---------------------------------------------------
   ESP32 GPIO
--------------------------------------------------- */
/* -------------------- DIGITAL WRITE -------------------- */
forBlock["digital_write"] = function (block, gen) {
  const pin = block.getFieldValue("PIN");
  const state = block.getFieldValue("STATE");

  // Check if PIN field contains a variable reference (like "pin")
  if (pin === "pin" || pin.startsWith("pin")) {
    addMachineImport(gen, "Pin");
    return `Pin(${pin}, Pin.OUT).value(${state})\n`;
  } else {
    addMachineImport(gen, "Pin");
    addSetup(gen, `setup_out_${pin}`, `pin${pin} = Pin(${pin}, Pin.OUT)`);
    return `pin${pin}.value(${state})\n`;
  }
};

/* -------------------- DIGITAL READ -------------------- */
forBlock["digital_read"] = function (block, gen) {
  const pin = block.getFieldValue("PIN");  // FIXED

  addMachineImport(gen, "Pin");
  addSetup(gen, `setup_in_${pin}`, `pin${pin} = Pin(${pin}, Pin.IN)`);

  return [`pin${pin}.value()`, Order.ATOMIC];
};

/* -------------------- ANALOG READ -------------------- */
forBlock["analog_read"] = function (block, gen) {
  const pin = block.getFieldValue("PIN");

  addMachineImport(gen, "Pin", "ADC");
  addSetup(gen, `setup_adc_${pin}`, `adc${pin} = ADC(Pin(${pin}))`);

  return [`adc${pin}.read()`, Order.ATOMIC];
};

/* -------------------- ANALOG WRITE (PWM) -------------------- */
forBlock["analog_write"] = function (block, gen) {
  const pin = block.getFieldValue("PIN");
  const duty = gen.valueToCode(block, "DUTY", Order.NONE) || "512";

  addMachineImport(gen, "Pin", "PWM");
  addSetup(gen, `setup_pwm_${pin}`, `pwm${pin} = PWM(Pin(${pin}))`);

  return `pwm${pin}.duty(${duty})\n`;
};

/* -------------------- LED SETUP -------------------- */
forBlock["set_led_pin"] = function (block, gen) {
  const pin = block.getFieldValue("PIN");

  addMachineImport(gen, "Pin");
  addSetup(gen, `setup_led`, `led = Pin(${pin}, Pin.OUT)`);

  return "";
};

forBlock["led_on"] = () => `led.on()\n`;
forBlock["led_off"] = () => `led.off()\n`;

/* -------------------- DIGITAL WRITE WITH VARIABLE PIN -------------------- */
forBlock["digital_write_variable"] = function (block, gen) {
  const pin = gen.valueToCode(block, "PIN", Order.NONE) || "0";
  const state = block.getFieldValue("STATE");

  addMachineImport(gen, "Pin");
  return `Pin(${pin}, Pin.OUT).value(${state})\n`;
};

/* ---------------------------------------------------
   CONTROL BLOCKS
--------------------------------------------------- */

forBlock["delay"] = function (block, generator) {
  addImport(generator, "import_time", "import time");
  return `time.sleep(${block.getFieldValue("NAME")})\n`;
};

// Millisecond delay
forBlock["delay_ms"] = function (block, generator) {
  addImport(generator, "import_time", "import time");
  const ms = block.getFieldValue("MS") || 100;
  return `time.sleep_ms(${ms})\n`;
};

// Random delay generator
forBlock["random_delay"] = function (block, generator) {
  addImport(generator, "import_time", "import time");
  addImport(generator, "import_random", "import random");
  const min = generator.valueToCode(block, "MIN", generator.ORDER_ATOMIC) || "50";
  const max = generator.valueToCode(block, "MAX", generator.ORDER_ATOMIC) || "200";
  return `time.sleep_ms(random.randint(${min}, ${max}))\n`;
};

forBlock["forever_block"] = function (block, generator) {
  const body = generator.statementToCode(block, "DO") || generator.PASS;
  return `while True:\n${body}`;
};

/* ---------------------------------------------------
   MOTORS (L293D)
--------------------------------------------------- */
forBlock["run_motor"] = function (block, generator) {
  const motor = block.getFieldValue("motor_number");
  const dir = block.getFieldValue("motor_direction").toLowerCase();
  const speed = block.getFieldValue("speed_value");

  addImport(generator, "import_motor", "from motor_module import L293D");

  const motorMap = {
    1: `motor1 = L293D(enable_pin=23, in1_pin=13, in2_pin=5)`,
    2: `motor2 = L293D(enable_pin=25, in1_pin=19, in2_pin=4)`,
    3: `motor3 = L293D(enable_pin=16, in1_pin=12, in2_pin=17)`,
    4: `motor4 = L293D(enable_pin=27, in1_pin=2, in2_pin=26)`
  };

  addSetup(generator, `motor_${motor}`, motorMap[motor]);

  return `motor${motor}.run(${speed}, "${dir}")\n`;
};

forBlock["stop_motor"] = function (block) {
  const motor = block.getFieldValue("motor_no");
  return `motor${motor}.stop_motor()\n`;
};

/* ---------------------------------------------------
   SERVO MOTORS
--------------------------------------------------- */
forBlock["setting_our_servo"] = function (block, generator) {
  const num = block.getFieldValue("our_servo_set");
  const angle = block.getFieldValue("our_angle_set");

  addImport(generator, "import_servo", "from motor_module import ServoMotor");
  addSetup(generator, `servo_${num}`, `servo${num} = ServoMotor(${num})`);

  return `servo${num}.set_angle(${angle})\n`;
};

/* ---------------------------------------------------
   DIGITAL/ANALOG/TEXTURE SENSORS
--------------------------------------------------- */

/* -------------------- DIGITAL SENSOR -------------------- */
forBlock["digital_sensor"] = function (block, gen) {
  const pin = block.getFieldValue("PIN");

  addMachineImport(gen, "Pin");
  addSetup(gen, `setup_sensor_${pin}`, `sensor${pin} = Pin(${pin}, Pin.IN)`);

  return [`sensor${pin}.value()`, Order.ATOMIC];
};

/* -------------------- ANALOG SENSOR -------------------- */
forBlock["analog_sensor"] = function (block, gen) {
  const pin = block.getFieldValue("PIN");

  addMachineImport(gen, "Pin", "ADC");
  addSetup(gen, `setup_adc2_${pin}`, `adc${pin} = ADC(Pin(${pin}))`);

  return [`adc${pin}.read()`, Order.ATOMIC];
};

/* -------------------- TOUCH SENSOR -------------------- */
forBlock["touch_sensor"] = function (block, gen) {
  const pin = block.getFieldValue("pin");  // lowercase to match sensors.js

  addMachineImport(gen, "Pin", "TouchPad");
  addSetup(gen, `setup_touch_${pin}`, `touch${pin} = TouchPad(Pin(${pin}))`);

  return [`touch${pin}.read()`, Order.ATOMIC];
};

/* ---------------------------------------------------
   UART COMMUNICATION
--------------------------------------------------- */

forBlock["init_serial"] = function (block, generator) {
  const port = block.getFieldValue("serial");
  const tx = block.getFieldValue("tx");
  const rx = block.getFieldValue("rx");
  const baud = block.getFieldValue("baudrate");

  addMachineImport(generator, "UART");
  addSetup(generator, `uart_${port}`, `uart${port} = UART(${port}, baudrate=${baud}, tx=${tx}, rx=${rx})`);

  return "";
};

forBlock["serial_write"] = function (block, generator) {
  const port = block.getFieldValue("serialselct");
  const text = block.getFieldValue("serialInput");
  
  addMachineImport(generator, "UART");
  addSetup(generator, `uart_setup_${port}`, `uart${port} = UART(${port}, baudrate=${config.communication.uartBaudrate}, tx=17, rx=16)`);
  
  return `uart${port}.write('${text}\\n')\n`;
};

forBlock["serial_check"] = function (block) {
  return [`uart${block.getFieldValue("serialselct")}.any()`, Order.ATOMIC];
};

forBlock["serial_read"] = function (block) {
  const s = block.getFieldValue("serialselct");
  return [`uart${s}.read().decode('utf-8')`, Order.ATOMIC];
};

forBlock["serial_input_text"] = b => [b.getFieldValue("input_value"), Order.ATOMIC];

forBlock["serial_input_equals"] = function (block) {
  const port = block.getFieldValue("serialselct");
  const val = block.getFieldValue("input_value");
  return [`uart${port}.read().decode('utf-8') == '${val}'`, Order.ATOMIC];
};

/* ---------------------------------------------------
   BLE / LINK MODULE
--------------------------------------------------- */

forBlock["ble_name"] = function (block, generator) {
  const name = block.getFieldValue("BLE");

  addImport(generator, "import_ble", "from link_module import LinkBLE");
  addSetup(generator, "ble_setup", `ble = LinkBLE("${name}")`);

  return `print("BLE Initialized")\n`;
};

forBlock["brightness_control"] = function (block, generator) {
  addImport(generator, "import_bright", "from brightness_module import BrightnessControl");
  addSetup(generator, "bright_setup", "brightness = BrightnessControl(ble)");

  return `brightness.update()\n`;
};

forBlock["gamepad_control"] = function (block, generator) {
  const button = block.getFieldValue("gamepadControl");

  addImport(generator, "import_gamepad", "from gamepadmult_module import GamepadControl");
  addSetup(generator, "gamepad_setup", "gamepad = GamepadControl(ble)");

  return [`gamepad.is_pressed("${button}")`, Order.ATOMIC];
};

forBlock["send_to_terminal"] = function (block, generator) {
  const msg = block.getFieldValue("MESSAGE");

  addImport(generator, "import_terminal", "from terminal_module import Terminal");
  addSetup(generator, "terminal_setup", "terminal = Terminal(ble)");

  return `terminal.send('${msg}')\n`;
};

forBlock["terminal_input_equals"] = function (block, generator) {
  const val = block.getFieldValue("INPUT_VALUE");

  addImport(generator, "import_terminal", "from terminal_module import Terminal");
  addSetup(generator, "terminal_setup", "terminal = Terminal(ble)");

  return [`terminal.get_message() == '${val}'`, Order.ATOMIC];
};

forBlock["get_data_from_terminal"] = function (block, generator) {
  addImport(generator, "import_terminal", "from terminal_module import Terminal");
  addSetup(generator, "terminal_setup", "terminal = Terminal(ble)");

  return [`terminal.get_message()`, Order.ATOMIC];
};

/* ---------------------------------------------------
   MODULES
--------------------------------------------------- */

// DHT11 SENSOR SETUP
forBlock["dht_on_wifi"] = function (block, generator) {
  const pin = block.getFieldValue("PIN");

  addMachineImport(generator, "Pin");
  addImport(generator, "import_dht", "import dht");
  addSetup(generator, "dht_setup", `dht_sensor = dht.DHT11(Pin(${pin}))`);

  return "# DHT11 sensor ready\n";
};

// DHT11 SENSOR READING
forBlock["dht_sensor"] = function (block, generator) {
  const sensor_type = block.getFieldValue("SENSOR");
  const pin = block.getFieldValue("PIN");
  
  addMachineImport(generator, "Pin");
  addImport(generator, "import_dht", "import dht");
  addSetup(generator, `dht_setup`, `dht_sensor = dht.DHT11(Pin(${pin}))`);
  
  // Generate code to measure and return the value
  const measureCode = `dht_sensor.measure()`;
  addSetup(generator, `dht_measure`, measureCode);
  
  const code = sensor_type === "Temperature" 
    ? `dht_sensor.temperature()`
    : `dht_sensor.humidity()`;
    
  return [code, generator.ORDER_ATOMIC];
};

// MIDDLE MOTOR SETUP
forBlock["middle_motor"] = function (block, generator) {
  addImport(generator, "import_motor", "from motor_module import L293D");
  addSetup(generator, "motor_3", `motor3 = L293D(enable_pin=16, in1_pin=12, in2_pin=17)`);
  addSetup(generator, "motor_4", `motor4 = L293D(enable_pin=27, in1_pin=2, in2_pin=26)`);

  return "# Middle motors ready (M3=right, M4=left)\n";
};

// MAIN MOTORS SETUP
forBlock["main_motors"] = function (block, generator) {
  addImport(generator, "import_motor", "from motor_module import L293D");
  addSetup(generator, "motor_1", `motor1 = L293D(enable_pin=23, in1_pin=13, in2_pin=5)`);
  addSetup(generator, "motor_2", `motor2 = L293D(enable_pin=25, in1_pin=19, in2_pin=4)`);
  addSetup(generator, "motor_3", `motor3 = L293D(enable_pin=16, in1_pin=12, in2_pin=17)`);
  addSetup(generator, "motor_4", `motor4 = L293D(enable_pin=27, in1_pin=2, in2_pin=26)`);

  return "# Main motors ready (FRONT: M3=right, M4=left; BACK: M1=left, M2=right)\n";
};

// SERIAL BEGIN
forBlock["serial_begin"] = function (block, generator) {
  const serial = block.getFieldValue("serial");
  const baud = block.getFieldValue("baud");

  addMachineImport(generator, "UART");
  
  if (serial === "") {
    // Serial 0 uses default pins
    addSetup(generator, "uart_0", `uart = UART(0, baudrate=${baud})`);
  } else {
    addSetup(generator, `uart_${serial}`, `uart${serial} = UART(${serial}, baudrate=${baud})`);
  }

  return "";
};

// DFPLAYER INIT
forBlock["init_dfplayer"] = function (block, generator) {
  const serial = block.getFieldValue("serial");
  const tx = block.getFieldValue("tx");
  const rx = block.getFieldValue("rx");

  addMachineImport(generator, "UART");
  addSetup(generator, `df_uart_${serial}`, `df_uart = UART(${serial}, baudrate=${config.communication.dfBaudrate}, tx=${tx}, rx=${rx})`);

  return "";
};

forBlock["set_volume"] = block =>
  `df_uart.write(bytes([0x7E,0xFF,0x06,0x06,0x00,0x00,${block.getFieldValue(
    "volume"
  )},(0xFE-(0x06+${block.getFieldValue("volume")})&0xFF),0xEF]))\n`;

forBlock["play_track_number"] = block =>
  `df_uart.write(bytes([0x7E,0xFF,0x06,0x03,0x00,0x00,${block.getFieldValue(
    "track"
  )},(0xFE-(0x03+${block.getFieldValue("track")})&0xFF),0xEF]))\n`;

//  ---------------------------------------------------
//    I2C MPU9250
// --------------------------------------------------- 

forBlock["mpu9250"] = function (block, generator) {
  addMachineImport(generator, "Pin", "I2C");
  addSetup(generator, "i2c_setup", "i2c = I2C(0, scl=Pin(22), sda=Pin(21))");
  return "# MPU9250 ready\n";
};

//  ---------------------------------------------------
//    ULTRASONIC SENSORS
// --------------------------------------------------- 
function setupUltrasonic(gen, tag, trig, echo) {
  addMachineImport(gen, "Pin", "time_pulse_us");
  addSetup(gen, `ultra_${tag}`, `trig_${tag} = Pin(${trig}, Pin.OUT)\necho_${tag} = Pin(${echo}, Pin.IN)`);
}

forBlock["ultrasonic_bottom"] = function (block, generator) {
  [
    ["FL", "TRIGFL", "ECHOFL"],
    ["FC", "TRIGFC", "ECHOFC"],
    ["FR", "TRIGFR", "ECHOFR"],
    ["BC", "TRIGBC", "ECHOBC"],
  ].forEach(([tag, t, e]) =>
    setupUltrasonic(generator, tag, block.getFieldValue(t), block.getFieldValue(e))
  );

  return "# Ultrasonic bottom ready\n";
};

forBlock["ultrasonic_on_top"] = function (block, generator) {
  setupUltrasonic(generator, "TOP", block.getFieldValue("TRIG"), block.getFieldValue("ECHO"));
  return "# Ultrasonic top ready\n";
};

/* ---------------------------------------------------
   SENSORS DATA SENDER STUBS
--------------------------------------------------- */
forBlock["send_motor_data"] = () => "send_motor_data()\n";
forBlock["send_top_data"] = () => "send_top_data()\n";
forBlock["send_bottom_data"] = () => "send_bottom_data()\n";

/* ---------------------------------------------------
   WI-FI CONFIGURATION
--------------------------------------------------- */
forBlock["wifi"] = function (block, generator) {
  const ssid = block.getFieldValue("SSID");
  const password = block.getFieldValue("PASSWORD");
  const ip = block.getFieldValue("IPADDRESS");

  addImport(generator, "import_network", "import network");
  addSetup(generator, "wifi_setup", `wlan = network.WLAN(network.STA_IF)\nwlan.active(True)\nwlan.connect('${ssid}', '${password}')`);

  return `# Wi-Fi configured (SSID: ${ssid}, IP: ${ip})\n`;
};

forBlock["wifi_navigation"] = function (block, generator) {
  const ssid = block.getFieldValue("SSID");
  const password = block.getFieldValue("PASSWORD");
  const ip = block.getFieldValue("IPADDRESS");

  addImport(generator, "import_network", "import network");
  addSetup(generator, "wifi_nav_setup", `wlan = network.WLAN(network.STA_IF)\nwlan.active(True)\nwlan.connect('${ssid}', '${password}')`);

  return `# Wi-Fi Navigation configured (SSID: ${ssid}, IP: ${ip})\n`;
};

/* ---------------------------------------------------
   ESP-NOW (MORSE CODE)
--------------------------------------------------- */
forBlock["sender_mac"] = function (block, generator) {
  const address = block.getFieldValue("SENDER_ADDRESS");

  addImport(generator, "import_espnow", "import espnow");
  addSetup(generator, "sender_mac_setup", `sender_mac = bytes([0xAA, 0xAA, 0xAA, 0xAA, 0xAA, ${address}])`);

  return "";
};

forBlock["receiver_mac"] = function (block, generator) {
  const address = block.getFieldValue("RECEIVER_ADDRESS");

  addImport(generator, "import_espnow", "import espnow");
  addSetup(generator, "receiver_mac_setup", `receiver_mac = bytes([0xAA, 0xAA, 0xAA, 0xAA, 0xAA, ${address}])`);

  return "";
};

forBlock["espnow_morse_start"] = function (block, generator) {
  addImport(generator, "import_espnow", "import espnow");
  addImport(generator, "import_network", "import network");
  addSetup(generator, "espnow_init", `sta = network.WLAN(network.STA_IF)\nsta.active(True)\ne = espnow.ESPNow()\ne.active(True)`);

  return "# ESP-NOW started\n";
};

forBlock["morse_key_indicator"] = function (block, generator) {
  const key = block.getFieldValue("KEY");
  const indicator = block.getFieldValue("INDICATOR");

  addMachineImport(generator, "Pin");
  addSetup(generator, "morse_key_setup", `morse_key = Pin(${key}, Pin.IN, Pin.PULL_UP)`);
  addSetup(generator, "morse_indicator_setup", `morse_indicator = Pin(${indicator}, Pin.OUT)`);

  return "# Morse key and indicator configured\n";
};

/* ---------------------------------------------------
   GATEWAY CONFIGURATION
--------------------------------------------------- */
forBlock["gateway_ip"] = function (block, generator) {
  const ip = block.getFieldValue("IP_ADDRESS");

  addSetup(generator, "gateway_ip_setup", `gateway_ip = '${ip}'`);

  return "";
};

forBlock["gateway_start"] = function (block, generator) {
  addImport(generator, "import_network", "import network");
  addImport(generator, "import_socket", "import socket");
  addSetup(generator, "gateway_start_setup", `ap = network.WLAN(network.AP_IF)\nap.active(True)\nap.config(essid='Gateway', password='12345678')`);

  return "# Gateway started\n";
};

forBlock["gateway_ip_config"] = function (block, generator) {
  const ssid = block.getFieldValue("SSID");
  const password = block.getFieldValue("PASSWORD");
  const ip = block.getFieldValue("IP_ADDRESS");

  addImport(generator, "import_network", "import network");
  addSetup(generator, "gateway_config", `ap = network.WLAN(network.AP_IF)\nap.active(True)\nap.config(essid='${ssid}', password='${password}')`);

  return `# Gateway configured (SSID: ${ssid}, IP: ${ip})\n`;
};

/* ---------------------------------------------------
   LIST/ARRAY BLOCKS
--------------------------------------------------- */

// Generic list creation
forBlock["custom_list_create"] = function (block, gen) {
  const elements = [];
  const itemCount = block.itemCount_ || 3;
  for (let i = 0; i < itemCount; i++) {
    const element = gen.valueToCode(block, 'ITEM' + i, Order.NONE) || '0';
    elements.push(element);
  }
  const code = '[' + elements.join(', ') + ']';
  return [code, Order.ATOMIC];
};

// Pin list creation (specialized for LED pins)
forBlock["custom_pin_list"] = function (block, gen) {
  const pins = block.getFieldValue('PINS');
  const code = '[' + pins + ']';
  return [code, Order.ATOMIC];
};

// For each in list - fixed variable name
forBlock["custom_for_each"] = function (block, gen) {
  const listCode = gen.valueToCode(block, 'LIST', Order.NONE) || '[]';
  const body = gen.statementToCode(block, 'DO') || '    pass';
  
  const code = `for pin in ${listCode}:\n${body}`;
  return code;
};

// Pin variable (for use inside for-each loops)
forBlock["pin_variable"] = function (block, gen) {
  return ['pin', Order.ATOMIC];
};

// i variable (for use in counting loops)
forBlock["i_variable"] = function (block, gen) {
  return ['i', Order.ATOMIC];
};

forBlock["blink_sequence"] = function (block, generator) {
  addImport(generator, "import_machine", "from machine import Pin");
  addImport(generator, "import_time", "import time");
  
  const pinList = generator.valueToCode(block, "PIN_LIST", generator.ORDER_ATOMIC) || "[2,4,5]";
  const onTime = generator.valueToCode(block, "ON_TIME", generator.ORDER_ATOMIC) || "100";
  const offTime = generator.valueToCode(block, "OFF_TIME", generator.ORDER_ATOMIC) || "100";
  const delayTime = generator.valueToCode(block, "DELAY", generator.ORDER_ATOMIC) || "50";
  
  return `for pin in ${pinList}:\n` +
         `  Pin(pin, Pin.OUT).value(1)\n` +
         `  time.sleep_ms(${onTime})\n` +
         `  Pin(pin, Pin.OUT).value(0)\n` +
         `  time.sleep_ms(${offTime})\n` +
         `  time.sleep_ms(${delayTime})\n`;
};

/* ---------------------------------------------------
   END OF FILE
--------------------------------------------------- */
