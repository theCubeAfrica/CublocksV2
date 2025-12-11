# Blockly Gesture Conflict Fixes Required

## Issue
Multiple interactive fields (FieldDropdown, FieldNumber, FieldTextInput) on the same appendDummyInput() cause gesture conflicts, resulting in:
- "Tried to call gesture.setStartField, but the gesture had already been started"
- "Tried to call gesture.handleBlockStart, but the gesture had already been started"  
- "Tried to call gesture.handleFlyoutStart, but the gesture had already been started"

## Files Requiring Fixes
1. **communication.js** - 12 blocks (3 critical, 4 high severity)
2. **modules.js** - 7 blocks (2 critical, 5 high severity)
3. **esp32.js** - 2 blocks (1 critical, 1 high severity)
4. **actuators.js** - 3 blocks (all high severity)

## Total: 24 blocks need fixing

## Fix Pattern
BEFORE (causes conflicts):
```javascript
this.appendDummyInput()
  .appendField("label")
  .appendField(new Blockly.FieldDropdown([...]), "field1")
  .appendField("another label")
  .appendField(new Blockly.FieldDropdown([...]), "field2");
```

AFTER (fixed):
```javascript
this.appendDummyInput()
  .appendField("label");
this.appendDummyInput()
  .appendField(new Blockly.FieldDropdown([...]), "field1");
this.appendDummyInput()
  .appendField("another label");
this.appendDummyInput()
  .appendField(new Blockly.FieldDropdown([...]), "field2");
```

## Priority Blocks to Fix First
1. communication.js: init_serial, serial_write, serial_input_equals, print_formatted
2. modules.js: init_dfplayer, ultrasonic_bottom, run_motor
3. esp32.js: analog_write
4. actuators.js: run_motor, stop_motor, setting_our_servo
