// src/lib/blocks-to-python.js
// Full smart Scratch → Python code generator
// Only imports modules when blocks are actually used!

// const getInputValue = (input, blocks) => {
//     if (!input || !input.block) return null;
//     const block = blocks.getBlock(input.block);
//     if (!block) return null;

//     switch (block.opcode) {
//         case "math_number":
//             return block.fields?.NUM?.value || "0";
//         case "text":
//             return `"${block.fields?.TEXT?.value || ""}"`;
//         case "argument_reporter_string_number":
//         case "argument_reporter_boolean":
//             return block.fields?.VALUE?.value || "0";
//         case "data_variable":
//             return block.fields?.VARIABLE?.value || "my_var";
//         default:
//             if (block.opcode.startsWith("operator_")) {
//                 return convertBlockToPython(block, blocks, 0).trim();
//             }
//             return null;
//     }
// };
let reporterTouch;
let reportergps;
let reporterCsda;
let reporterLTerminal;
let reporterUltrasonic;
let esp32serial_sendtext;
let setup_gmno;
let setup_enpin;
let setup_in1pin;
let setup_in2pin;
let setup_servopin;
let setup_touchpin;
let setup_ghttype;
let setup_dhtpin;
let setup_hcsrtype;
let setup_hcsrepin;
let setup_hcsrtpin;
let setup_ifultrasonic;
let setup_blename;
let setup_uartno;
let setup_baudi;
let setup_tx;
let setup_rx;
let setup_servoif;
let setup_ifmovmotor;
let setup_ifdhtmeasure;
let setup_iflinkble;
let setup_iflinkbright;
let setup_iflinksendterm;
let setup_ifcomcomserinit;
let setup_ifcomcomsersend;
let setup_ifcomcomprintterm;
let setup_wait;

const getInputValue = (input, blocks) => {
    if (!input || !input.block) return null;
    const block = blocks.getBlock(input.block);
    if (!block) return null;

    switch (block.opcode) {
        case "math_number":
            return block.fields?.NUM?.value || "0";
        case "text":
            return `"${block.fields?.TEXT?.value || ""}"`;
        case "argument_reporter_string_number":
        case "argument_reporter_boolean":
            return block.fields?.VALUE?.value || "0";
        case "data_variable":
            return block.fields?.VARIABLE?.value || "my_var";

        // === Custom ESP32 pin Reads (Reporters) ===
        case "esp32serial_Esp32DigitalRead": {
            const dIn =
                getMenuValueFromBlock(block, "ESP_DPIN_IN", blocks) || "4";
            return `Pin(${dIn}, Pin.IN).value()`;
        }
        case "esp32serial_Esp32AnalogRead": {
            const aIn =
                getMenuValueFromBlock(block, "ESP_APIN_IN", blocks) || "39";
            return `ADC(Pin(${aIn})).read()`;
        }

        // === Custom  Sensor Reads (Reporters) ===
        case "sensors_DigitalSensorRead": {
            const dstype =
                getInputOrFieldValue(block, "D_SENSOR_TYPE", blocks) ||
                getMenuValueFromBlock(block, "D_SENSOR_TYPE", blocks);
            const sdin =
                getInputOrFieldValue(block, "SENSOR_DPIN_IN", blocks) ||
                getMenuValueFromBlock(block, "SENSOR_DPIN_IN", blocks);

            return `Pin(${sdin}, Pin.IN).value()`;
        }
        case "sensors_AnalogSensorRead": {
            const astype =
                getInputOrFieldValue(block, "A_SENSOR_TYPE", blocks) ||
                getMenuValueFromBlock(block, "A_SENSOR_TYPE", blocks);
            const sain =
                getInputOrFieldValue(block, "SENSOR_APIN_IN", blocks) ||
                getMenuValueFromBlock(block, "SENSOR_APIN_IN", blocks);

            return `ADC(Pin(${sain})).read()`;
        }

        case "sensors_TouchSensorRead": {
            reporterTouch = 1;
            const stin =
                getInputOrFieldValue(block, "SENSOR_TPIN_IN", blocks) ||
                getMenuValueFromBlock(block, "SENSOR_TPIN_IN", blocks);
            setup_touchpin = stin;
            return `touch${stin}.read()`;
        }
        case "sensors_DHTSensorRead": {
            const dtype =
                getInputOrFieldValue(block, "DATA_TYPE", blocks) ||
                getMenuValueFromBlock(block, "DATA_TYPE", blocks);
            const dhtst =
                getInputOrFieldValue(block, "DHT_SENSOR_TYPE", blocks) ||
                getMenuValueFromBlock(block, "DHT_SENSOR_TYPE", blocks);
            const dhtsp =
                getInputOrFieldValue(block, "DHT_SENSOR_PIN", blocks) ||
                getMenuValueFromBlock(block, "DHT_SENSOR_PIN", blocks);
            setup_ghttype = dhtst;
            setup_dhtpin = dhtsp;
            return `sensor.${dtype}()`;
        }

        case "sensors_UltrasonicSensorRead": {
            reporterUltrasonic = 1;
            const udtype =
                getInputOrFieldValue(block, "DATA_TYPE", blocks) ||
                getMenuValueFromBlock(block, "DATA_TYPE", blocks);
            const hcsrt =
                getInputOrFieldValue(block, "ULTRASONIC_SENSOR_TYPE", blocks) ||
                getMenuValueFromBlock(block, "ULTRASONIC_SENSOR_TYPE", blocks);
            const hcsrep =
                getInputOrFieldValue(
                    block,
                    "ULTRASONIC_SENSOR_E_PIN",
                    blocks,
                ) ||
                getMenuValueFromBlock(block, "ULTRASONIC_SENSOR_E_PIN", blocks);
            const hcsrtp =
                getInputOrFieldValue(
                    block,
                    "ULTRASONIC_SENSOR_T_PIN",
                    blocks,
                ) ||
                getMenuValueFromBlock(block, "ULTRASONIC_SENSOR_T_PIN", blocks);
            setup_hcsrtype = hcsrt;
            setup_hcsrepin = hcsrep;
            setup_hcsrtpin = hcsrtp;
            return `sensor.distance()`;
        }

        // === Custom  link Reads (Reporters) ===
        case "link_LinkGamepadPState": {
            reportergps = 1;
            const lgs =
                getInputOrFieldValue(block, "LINK_GP_STATE", blocks) ||
                getMenuValueFromBlock(block, "LINK_GP_STATE", blocks);

            return `gamepad.is_pressed("${lgs}")`;
        }
        case "link_LinkisDFTerminal": {
            reporterLTerminal = 1;
            const lic = getInputOrFieldValue(block, "LINK_IDFT_CHECK", blocks);

            return `terminal.get_message() == ${lic}`;
        }
        case "link_LinkGetDFTerminal": {
            reporterLTerminal = 1;
            return `terminal.get_message()`;
        }
        // === Custom  communication Reads (Reporters) ===
        case "communication_CommunicationSCDAvalability": {
            reporterCsda = 1;
            const cspn =
                getInputOrFieldValue(block, "CS_PORT_NO", blocks) ||
                getMenuValueFromBlock(block, "CS_PORT_NO", blocks);

            return `uart${cspn}.any()`;
        }

        case "communication_CommunicationSRD": {
            reporterCsda = 1;
            const cspn =
                getInputOrFieldValue(block, "CS_PORT_NO", blocks) ||
                getMenuValueFromBlock(block, "CS_PORT_NO", blocks);

            return `uart${cspn}.read().decode('utf-8')`;
        }

        case "communication_CommunicationSRCDR": {
            reporterCsda = 1;
            const cspn =
                getInputOrFieldValue(block, "CS_PORT_NO", blocks) ||
                getMenuValueFromBlock(block, "CS_PORT_NO", blocks);
            const csdtc = getInputOrFieldValue(
                block,
                "CS_DATA_TO_COMPARE",
                blocks,
            );
            const newcsdtc = csdtc.replace(/^['"]|['"]$/g, "");

            return `uart${cspn}.read().decode('utf-8') == '${newcsdtc}'`;
        }

        // === Operators (already handled recursively) ===
        default:
            if (block.opcode.startsWith("operator_")) {
                return convertBlockToPython(block, blocks, 0).trim();
            }
            return null;
    }
};

const getMenuValueFromBlock = (blockObj, inputName, blocks) => {
    const input = blockObj.inputs?.[inputName];
    if (!input || !input.block) return null;

    const inner = blocks.getBlock(input.block);
    if (!inner) return null;

    // Scratch menu blocks always store the value in:
    // fields[<fieldName>].value
    const fieldNames = Object.keys(inner.fields || {});
    if (fieldNames.length === 0) return null;

    return inner.fields[fieldNames[0]].value;
};

const getInputOrFieldValue = (block, inputName, blocks) => {
    const input = block.inputs?.[inputName];
    if (!input) return null;

    // If it's connected to another block
    if (input.block) {
        return getInputValue(input, blocks);
    }

    // Otherwise, maybe it's a direct menu field
    return block.fields?.[inputName]?.value ?? null;
};

const convertBlockToPython = (block, blocks, indentLevel = 0) => {
    if (!block || !block.opcode) return "";

    const indent = "    ".repeat(indentLevel);
    let line = "";

    switch (block.opcode) {
        // === Standard Scratch ===
        case "event_whenflagclicked":
            line = `${indent}when flag clicked:\n`;
            break;
        case "event_whenkeypressed":
            const key = block.fields?.KEY_OPTION?.value || "space";
            line = `${indent}when key "${key}" pressed:\n`;
            break;

        // Control
        case "control_wait":
            // const wait = getInputValue(block.inputs?.DURATION, blocks) || 1;
            const wait =
                getInputOrFieldValue(block, "DURATION", blocks) ||
                getMenuValueFromBlock(block, "DURATION", blocks);
            line = `${indent}sleep(${wait})\n`;
            break;

        case "control_repeat": {
            // Get the number of times (from the TIMES input)
            const timesBlockId = block.inputs?.TIMES?.block;
            const times = timesBlockId
                ? (
                      getInputValue({ block: timesBlockId }, blocks) || "10"
                  ).trim()
                : "10";

            line = `${indent}for _ in range(${times}):\n`;
            const loopOpcodes = new Set();
            // Process the body (SUBSTACK) with proper indentation
            if (block.inputs?.SUBSTACK?.block) {
                line += processBlockRecursively(
                    block.inputs.SUBSTACK.block,
                    blocks,
                    new Set(),
                    indentLevel + 1,
                    loopOpcodes,
                );
            }
            // Now use loopOpcodes to trigger imports/setup if needed
            // Example: check if certain opcodes appear inside the loop
            if ([...loopOpcodes].some((op) => op.includes("control_wait"))) {
                setup_wait = 1;
            }

            if (
                [...loopOpcodes].some((op) =>
                    op.includes("actuators_ActuatorMoveServo"),
                )
            ) {
                setup_servoif = 1;
            }
            if (
                [...loopOpcodes].some(
                    (op) => op === "actuators_ActuatorMoveServo",
                )
            ) {
                setup_servoif = 1;
            }

            if (
                [...loopOpcodes].some(
                    (op) => op === "actuators_ActuatorMoveMotor",
                )
            ) {
                setup_ifmovmotor = 1;
            }

            if (
                [...loopOpcodes].some((op) => op === "sensors_DHTSensorMesure")
            ) {
                setup_ifdhtmeasure = 1;
            }

            if (
                [...loopOpcodes].some(
                    (op) => op === "sensors_UltrasonicSensorMeasure",
                )
            ) {
                setup_ifultrasonic = 1;
            }
            if (
                [...loopOpcodes].some(
                    (op) => op === "sensors_UltrasonicSensorRead",
                )
            ) {
                setup_ifultrasonic = 1;
            }

            if (
                [...loopOpcodes].some(
                    (op) => op === "link_LinkBrightnessControl",
                )
            ) {
                setup_iflinkbright = 1;
            }
            if (
                [...loopOpcodes].some((op) => op === "link_LinkSendToTerminal")
            ) {
                setup_iflinksendterm = 1;
            }
            if (
                [...loopOpcodes].some(
                    (op) => op === "communication_CommunicationSrialInit",
                )
            ) {
                setup_ifcomcomserinit = 1;
            }
            if (
                [...loopOpcodes].some(
                    (op) => op === "communication_CommunicationSrialSend",
                )
            ) {
                setup_ifcomcomsersend = 1;
            }
            // You can add more checks here for other modules

            // Prevent generic SUBSTACK processing from adding duplicate code
            return line;
        }
        case "control_forever":
            line = `${indent}while True:\n`;
            break;
        // case "control_forever":
        //     line = `${indent}while True:\n`;

        //     if (block.inputs?.SUBSTACK?.block) {
        //         line += processBlockRecursively(
        //             block.inputs.SUBSTACK.block,
        //             blocks,
        //             new Set(),
        //             indentLevel + 1,
        //             null,
        //         );
        //     }
        //     return line; // Add this return!
        //     break;

        case "control_if": {
            const conditionBlockId = block.inputs?.CONDITION?.block;
            const condition = conditionBlockId
                ? (
                      getInputValue({ block: conditionBlockId }, blocks) ||
                      "True"
                  ).trim()
                : "True";

            line = `${indent}if ${condition}:\n`;
            const ifOpcodes = new Set();
            // Manually process SUBSTACK with correct indentation
            if (block.inputs?.SUBSTACK?.block) {
                line += processBlockRecursively(
                    block.inputs.SUBSTACK.block,
                    blocks,
                    new Set(),
                    indentLevel + 1,
                    ifOpcodes,
                );
            }
            // Use opcodes from inside the if-branch
            if ([...ifOpcodes].some((op) => op === "control_wait")) {
                setup_wait = 1;
            }
            if (
                [...ifOpcodes].some(
                    (op) => op === "actuators_ActuatorMoveServo",
                )
            ) {
                setup_servoif = 1;
            }

            if (
                [...ifOpcodes].some(
                    (op) => op === "actuators_ActuatorMoveMotor",
                )
            ) {
                setup_ifmovmotor = 1;
            }

            if ([...ifOpcodes].some((op) => op === "sensors_DHTSensorMesure")) {
                setup_ifdhtmeasure = 1;
            }

            if (
                [...ifOpcodes].some(
                    (op) => op === "sensors_UltrasonicSensorMeasure",
                )
            ) {
                setup_ifultrasonic = 1;
            }
            if (
                [...ifOpcodes].some(
                    (op) => op === "sensors_UltrasonicSensorRead",
                )
            ) {
                setup_ifultrasonic = 1;
            }

            if (
                [...ifOpcodes].some((op) => op === "link_LinkBrightnessControl")
            ) {
                setup_iflinkbright = 1;
            }
            if ([...ifOpcodes].some((op) => op === "link_LinkSendToTerminal")) {
                setup_iflinksendterm = 1;
            }
            if (
                [...ifOpcodes].some(
                    (op) => op === "communication_CommunicationSrialInit",
                )
            ) {
                setup_ifcomcomserinit = 1;
            }
            if (
                [...ifOpcodes].some(
                    (op) => op === "communication_CommunicationSrialSend",
                )
            ) {
                setup_ifcomcomsersend = 1;
            }

            // IMPORTANT: Do NOT process CONDITION or SUBSTACK generically later
            // So we return early — the rest will be handled by recursion on 'next'
            return line;
        }

        case "control_if_else": {
            const conditionBlockId = block.inputs?.CONDITION?.block;
            const condition = conditionBlockId
                ? (
                      getInputValue({ block: conditionBlockId }, blocks) ||
                      "True"
                  ).trim()
                : "True";

            line = `${indent}if ${condition}:\n`;
            const trueOpcodes = new Set();
            if (block.inputs?.SUBSTACK?.block) {
                line += processBlockRecursively(
                    block.inputs.SUBSTACK.block,
                    blocks,
                    new Set(),
                    indentLevel + 1,
                    trueOpcodes,
                );
            }

            line += `${indent}else:\n`;
            const falseOpcodes = new Set();
            if (block.inputs?.SUBSTACK2?.block) {
                line += processBlockRecursively(
                    block.inputs.SUBSTACK2.block,
                    blocks,
                    new Set(),
                    indentLevel + 1,
                    falseOpcodes,
                );
            }

            // Combine both branches
            const elseIfOpcodes = new Set([...trueOpcodes, ...falseOpcodes]);

            if ([...elseIfOpcodes].some((op) => op === "control_wait")) {
                setup_wait = 1;
            }

            if (
                [...elseIfOpcodes].some(
                    (op) => op === "actuators_ActuatorMoveServo",
                )
            ) {
                setup_servoif = 1;
            }

            if (
                [...elseIfOpcodes].some(
                    (op) => op === "actuators_ActuatorMoveMotor",
                )
            ) {
                setup_ifmovmotor = 1;
            }

            if (
                [...elseIfOpcodes].some(
                    (op) => op === "sensors_DHTSensorMesure",
                )
            ) {
                setup_ifdhtmeasure = 1;
            }

            if (
                [...elseIfOpcodes].some(
                    (op) => op === "sensors_UltrasonicSensorMeasure",
                )
            ) {
                setup_ifultrasonic = 1;
            }
            if (
                [...elseIfOpcodes].some(
                    (op) => op === "sensors_UltrasonicSensorRead",
                )
            ) {
                setup_ifultrasonic = 1;
            }

            if (
                [...elseIfOpcodes].some(
                    (op) => op === "link_LinkBrightnessControl",
                )
            ) {
                setup_iflinkbright = 1;
            }
            if (
                [...elseIfOpcodes].some(
                    (op) => op === "link_LinkSendToTerminal",
                )
            ) {
                setup_iflinksendterm = 1;
            }
            if (
                [...elseIfOpcodes].some(
                    (op) => op === "communication_CommunicationSrialInit",
                )
            ) {
                setup_ifcomcomserinit = 1;
            }
            if (
                [...elseIfOpcodes].some(
                    (op) => op === "communication_CommunicationSrialSend",
                )
            ) {
                setup_ifcomcomsersend = 1;
            }

            // Repeat for other features: motors, servo, UART, BLE, etc.

            // Return early to prevent double processing
            return line;
        }
        // === ESP32 Serial Extension ===
        case "esp32serial_Esp32DigitalWrite": {
            const dPin = getMenuValueFromBlock(block, "ESP_DPIN_OUT", blocks);
            const dState = getMenuValueFromBlock(
                block,
                "ESP_DPIN_OUT_STATE",
                blocks,
            );
            line = `${indent}Pin(${dPin}, Pin.OUT).value(${dState})\n`;
            break;
        }
        case "esp32serial_Esp32AnalogWrite": {
            const pwmPin =
                getInputOrFieldValue(block, "ESP_PWMPIN_OUT", blocks) ||
                getMenuValueFromBlock(block, "ESP_PWMPIN_OUT", blocks);
            const pwmVal = getInputOrFieldValue(
                block,
                "ESP_DPIN_OUT_VALUE",
                blocks,
            );

            line = `${indent}PWM(Pin(${pwmPin})).duty(${pwmVal})\n`;
            break;
        }

        case "esp32serial_Esp32DigitalRead": {
            const dIn = getMenuValueFromBlock(block, "ESP_DPIN_IN", blocks);
            line = `Pin(${dIn}, Pin.IN).value()\n`;
            break;
        }

        case "esp32serial_Esp32AnalogRead": {
            const aIn = getMenuValueFromBlock(block, "ESP_APIN_IN", blocks);
            line = `ADC(Pin(${aIn})).read()\n`;
            break;
        }

        case "esp32serial_whenEsp32Start":
            line = `${indent}# When ESP32 Start\n`;
            break;
        //...........................operator.....................................................

        case "operator_add": {
            const leftValueadd =
                getInputOrFieldValue(block, "NUM1", blocks) ||
                getMenuValueFromBlock(block, "NUM1", blocks) ||
                "0";

            const rightValueadd =
                getInputOrFieldValue(block, "NUM2", blocks) ||
                getMenuValueFromBlock(block, "NUM2", blocks) ||
                "0";

            const finalleftValueadd = leftValueadd.replace(/^['"]|['"]$/g, "");
            const finalrightValueadd = rightValueadd.replace(
                /^['"]|['"]$/g,
                "",
            );

            line = `${indent}${finalleftValueadd} + ${finalrightValueadd}`;
            break;
        }

        case "operator_subtract": {
            const leftValuesubtract =
                getInputOrFieldValue(block, "NUM1", blocks) ||
                getMenuValueFromBlock(block, "NUM1", blocks) ||
                "0";

            const rightValuesubtract =
                getInputOrFieldValue(block, "NUM2", blocks) ||
                getMenuValueFromBlock(block, "NUM2", blocks) ||
                "0";

            const finalleftValuesubtract = leftValuesubtract.replace(
                /^['"]|['"]$/g,
                "",
            );
            const finalrightValuesubtract = rightValuesubtract.replace(
                /^['"]|['"]$/g,
                "",
            );

            line = `${indent}${finalleftValuesubtract} - ${finalrightValuesubtract}`;
            break;
        }

        case "operator_multiply": {
            const leftValuemultiply =
                getInputOrFieldValue(block, "NUM1", blocks) ||
                getMenuValueFromBlock(block, "NUM1", blocks) ||
                "0";

            const rightValuemultiply =
                getInputOrFieldValue(block, "NUM2", blocks) ||
                getMenuValueFromBlock(block, "NUM2", blocks) ||
                "0";

            const finalleftValuemultiply = leftValuemultiply.replace(
                /^['"]|['"]$/g,
                "",
            );
            const finalrightValuemultiply = rightValuemultiply.replace(
                /^['"]|['"]$/g,
                "",
            );

            line = `${indent}${finalleftValuemultiply} * ${finalrightValuemultiply}`;
            break;
        }

        case "operator_divide": {
            const leftValuedivide =
                getInputOrFieldValue(block, "NUM1", blocks) ||
                getMenuValueFromBlock(block, "NUM1", blocks) ||
                "0";

            const rightValuedivide =
                getInputOrFieldValue(block, "NUM2", blocks) ||
                getMenuValueFromBlock(block, "NUM2", blocks) ||
                "0";

            const finalleftValuedivide = leftValuedivide.replace(
                /^['"]|['"]$/g,
                "",
            );
            const finalrightValuedivide = rightValuedivide.replace(
                /^['"]|['"]$/g,
                "",
            );

            line = `${indent}${finalleftValuedivide} / ${finalrightValuedivide}`;
            break;
        }

        case "operator_lt": {
            const leftValuelt =
                getInputOrFieldValue(block, "OPERAND1", blocks) ||
                getMenuValueFromBlock(block, "OPERAND1", blocks);

            const rightValuelt =
                getInputOrFieldValue(block, "OPERAND2", blocks) ||
                getMenuValueFromBlock(block, "OPERAND2", blocks);

            const finalleftValuelt = leftValuelt.replace(/^['"]|['"]$/g, "");
            const finalrightValuelt = rightValuelt.replace(/^['"]|['"]$/g, "");

            line = `${indent}${finalleftValuelt} < ${finalrightValuelt}`;
            break;
        }
        case "operator_gt": {
            const leftValuelt =
                getInputOrFieldValue(block, "OPERAND1", blocks) ||
                getMenuValueFromBlock(block, "OPERAND1", blocks);

            const rightValuelt =
                getInputOrFieldValue(block, "OPERAND2", blocks) ||
                getMenuValueFromBlock(block, "OPERAND2", blocks);

            const finalleftValuelt = leftValuelt.replace(/^['"]|['"]$/g, "");
            const finalrightValuelt = rightValuelt.replace(/^['"]|['"]$/g, "");

            line = `${indent}${finalleftValuelt} > ${finalrightValuelt}`;
            break;
        }
        case "operator_equals": {
            const leftValuelt =
                getInputOrFieldValue(block, "OPERAND1", blocks) ||
                getMenuValueFromBlock(block, "OPERAND1", blocks);

            const rightValuelt =
                getInputOrFieldValue(block, "OPERAND2", blocks) ||
                getMenuValueFromBlock(block, "OPERAND2", blocks);

            const finalleftValuelt = leftValuelt.replace(/^['"]|['"]$/g, "");
            const finalrightValuelt = rightValuelt.replace(/^['"]|['"]$/g, "");

            line = `${indent}${finalleftValuelt} == ${finalrightValuelt}`;
            break;
        }
        case "operator_and": {
            const leftValuelt =
                getInputOrFieldValue(block, "OPERAND1", blocks) ||
                getMenuValueFromBlock(block, "OPERAND1", blocks) ||
                "1";

            const rightValuelt =
                getInputOrFieldValue(block, "OPERAND2", blocks) ||
                getMenuValueFromBlock(block, "OPERAND2", blocks) ||
                "1";

            const finalleftValuelt = leftValuelt.replace(/^['"]|['"]$/g, "");
            const finalrightValuelt = rightValuelt.replace(/^['"]|['"]$/g, "");

            line = `${indent}${finalleftValuelt} and ${finalrightValuelt}`;
            break;
        }

        case "operator_or": {
            const leftValuelt =
                getInputOrFieldValue(block, "OPERAND1", blocks) ||
                getMenuValueFromBlock(block, "OPERAND1", blocks) ||
                "0";

            const rightValuelt =
                getInputOrFieldValue(block, "OPERAND2", blocks) ||
                getMenuValueFromBlock(block, "OPERAND2", blocks) ||
                "0";

            const finalleftValuelt = leftValuelt.replace(/^['"]|['"]$/g, "");
            const finalrightValuelt = rightValuelt.replace(/^['"]|['"]$/g, "");

            line = `${indent}${finalleftValuelt} or ${finalrightValuelt}`;
            break;
        }
        case "operator_not": {
            const leftValuelt =
                getInputOrFieldValue(block, "OPERAND", blocks) ||
                getMenuValueFromBlock(block, "OPERAND", blocks) ||
                "0";

            const finalleftValuelt = leftValuelt.replace(/^['"]|['"]$/g, "");

            line = `${indent}not(${finalleftValuelt})`;
            break;
        }
        case "operator_join": {
            const firststring =
                getInputOrFieldValue(block, "STRING1", blocks) ||
                getMenuValueFromBlock(block, "STRING1", blocks) ||
                "0";

            const secondstring =
                getInputOrFieldValue(block, "STRING2", blocks) ||
                getMenuValueFromBlock(block, "STRING2", blocks) ||
                "0";

            const finalfirststring = firststring.replace(/^['"]|['"]$/g, "");
            const finalsecondstring = secondstring.replace(/^['"]|['"]$/g, "");

            line = `${indent}${firststring} + ${secondstring}`;
            break;
        }

        //..............................data(Variables)............................................................

        case "data_setvariableto": {
            const variableName =
                getInputOrFieldValue(block, "VARIABLE", blocks) ||
                getMenuValueFromBlock(block, "VARIABLE", blocks) ||
                block.fields?.VARIABLE?.value;
            const variableValue = getInputOrFieldValue(block, "VALUE", blocks);
            const finalvariableValue = variableValue.replace(
                /^['"]|['"]$/g,
                "",
            );

            line = `${indent}${variableName} = ${finalvariableValue}\n`;
            break;
        }

        case "data_changevariableby": {
            const variableName =
                getInputOrFieldValue(block, "VARIABLE", blocks) ||
                getMenuValueFromBlock(block, "VARIABLE", blocks) ||
                block.fields?.VARIABLE?.value;
            const variableValue = getInputOrFieldValue(block, "VALUE", blocks);
            const finalvariableValue = variableValue.replace(
                /^['"]|['"]$/g,
                "",
            );

            line = `${indent}${variableName} = ${variableName} + ${finalvariableValue}\n`;
            break;
        }
        //.......................................................................................
        //..............................Actuators............................................................

        case "actuators_ActuatorMoveMotor": {
            const amno =
                getInputOrFieldValue(block, "ACTUATOR_MOTOR_NO", blocks) ||
                getMenuValueFromBlock(block, "ACTUATOR_MOTOR_NO", blocks);
            const amdir =
                getInputOrFieldValue(block, "ACTUATOR_MOTOR_DIR", blocks) ||
                getMenuValueFromBlock(block, "ACTUATOR_MOTOR_DIR", blocks);
            const amspeed = getInputOrFieldValue(
                block,
                "ACTUATOR_MOTOR_SPEED",
                blocks,
            );
            setup_gmno = amno;
            if (setup_gmno == 1) {
                setup_enpin = 23;
                setup_in1pin = 13;
                setup_in2pin = 5;
            }
            if (setup_gmno == 2) {
                setup_enpin = 25;
                setup_in1pin = 19;
                setup_in2pin = 4;
            }
            if (setup_gmno == 3) {
                setup_enpin = 16;
                setup_in1pin = 12;
                setup_in2pin = 17;
            }
            if (setup_gmno == 4) {
                setup_enpin = 27;
                setup_in1pin = 2;
                setup_in2pin = 26;
            }

            line = `${indent}m${amno}.${amdir}(${amspeed})\n`;
            break;
        }

        case "actuators_ActuatorStopMotor": {
            const amno =
                getInputOrFieldValue(block, "ACTUATOR_MOTOR_NO", blocks) ||
                getMenuValueFromBlock(block, "ACTUATOR_MOTOR_NO", blocks);

            line = `${indent}m${amno}.stop()\n`;
            break;
        }

        case "actuators_ActuatorMoveServo": {
            const spno =
                getInputOrFieldValue(block, "SERVO_PIN_NO", blocks) ||
                getMenuValueFromBlock(block, "SERVO_PIN_NO", blocks);
            const sangle = getInputOrFieldValue(block, "SERVO_ANGLE", blocks);
            setup_servopin = spno;
            line = `${indent}servo${spno}.set_angle(${sangle})\n`;
            break;
        }
        //..................................................................................................

        //..............................Sensors............................................................

        case "sensors_DigitalSensorRead": {
            const dstype =
                getInputOrFieldValue(block, "D_SENSOR_TYPE", blocks) ||
                getMenuValueFromBlock(block, "D_SENSOR_TYPE", blocks);
            const sdin =
                getInputOrFieldValue(block, "SENSOR_DPIN_IN", blocks) ||
                getMenuValueFromBlock(block, "SENSOR_DPIN_IN", blocks);

            line = `Pin(${sdin}, Pin.IN).value()`;
            break;
        }

        case "sensors_AnalogSensorRead": {
            const astype =
                getInputOrFieldValue(block, "A_SENSOR_TYPE", blocks) ||
                getMenuValueFromBlock(block, "A_SENSOR_TYPE", blocks);
            const sain =
                getInputOrFieldValue(block, "SENSOR_APIN_IN", blocks) ||
                getMenuValueFromBlock(block, "SENSOR_APIN_IN", blocks);

            line = `ADC(Pin(${sain})).read()`;
            break;
        }

        case "sensors_TouchSensorRead": {
            const stin =
                getInputOrFieldValue(block, "SENSOR_TPIN_IN", blocks) ||
                getMenuValueFromBlock(block, "SENSOR_TPIN_IN", blocks);
            setup_touchpin = stin;
            line = `touch${stin}.read()`;
            break;
        }
        case "sensors_DHTSensorMesure": {
            line = `${indent}sensor.measure()\n`;
            break;
        }
        case "sensors_DHTSensorRead": {
            const dtype =
                getInputOrFieldValue(block, "DATA_TYPE", blocks) ||
                getMenuValueFromBlock(block, "DATA_TYPE", blocks);
            const dhtst =
                getInputOrFieldValue(block, "DHT_SENSOR_TYPE", blocks) ||
                getMenuValueFromBlock(block, "DHT_SENSOR_TYPE", blocks);
            const dhtsp =
                getInputOrFieldValue(block, "DHT_SENSOR_PIN", blocks) ||
                getMenuValueFromBlock(block, "DHT_SENSOR_PIN", blocks);
            setup_ghttype = dhtst;
            setup_dhtpin = dhtsp;
            line = `sensor.${dtype}()`;
            break;
        }

        case "sensors_UltrasonicSensorRead": {
            const udtype =
                getInputOrFieldValue(block, "DATA_TYPE", blocks) ||
                getMenuValueFromBlock(block, "DATA_TYPE", blocks);
            const hcsrt =
                getInputOrFieldValue(block, "ULTRASONIC_SENSOR_TYPE", blocks) ||
                getMenuValueFromBlock(block, "ULTRASONIC_SENSOR_TYPE", blocks);
            const hcsrep =
                getInputOrFieldValue(
                    block,
                    "ULTRASONIC_SENSOR_E_PIN",
                    blocks,
                ) ||
                getMenuValueFromBlock(block, "ULTRASONIC_SENSOR_E_PIN", blocks);
            const hcsrtp =
                getInputOrFieldValue(
                    block,
                    "ULTRASONIC_SENSOR_T_PIN",
                    blocks,
                ) ||
                getMenuValueFromBlock(block, "ULTRASONIC_SENSOR_T_PIN", blocks);
            setup_hcsrtype = hcsrt;
            setup_hcsrepin = hcsrep;
            setup_hcsrtpin = hcsrtp;
            setup_ifultrasonic = 1;
            line = `sensor.distance()`;
            break;
        }
        case "sensors_UltrasonicSensorMeasure": {
            line = `${indent}sensor.measure()\n`;
            break;
        }
        //..................................................................................................

        //..............................LINK............................................................

        case "link_LinkBLEname": {
            const lbn = getInputOrFieldValue(block, "LINK_BLE_NAME", blocks);
            // Remove wrapping quotes if they exist
            const newlbn = lbn.replace(/^['"]|['"]$/g, "");
            setup_blename = lbn;
            line = `${indent}print("BLE initialized as ${newlbn}")\n`;
            break;
        }

        case "link_LinkBrightnessControl": {
            line = `${indent}brightness.update()\n`;
            break;
        }

        case "link_LinkGamepadPState": {
            const lgs =
                getInputOrFieldValue(block, "LINK_GP_STATE", blocks) ||
                getMenuValueFromBlock(block, "LINK_GP_STATE", blocks);

            line = `gamepad.is_pressed("${lgs}")`;
            break;
        }

        case "link_LinkSendToTerminal": {
            const ltts = getInputOrFieldValue(
                block,
                "LINK_TO_TERMINAL_SEND",
                blocks,
            );

            line = `${indent}terminal.send(${ltts})\n`;
            break;
        }

        case "link_LinkisDFTerminal": {
            const lic = getInputOrFieldValue(block, "LINK_IDFT_CHECK", blocks);

            line = `terminal.get_message() == ${lic}`;
            break;
        }
        case "link_LinkGetDFTerminal": {
            line = `terminal.get_message()`;
            break;
        }
        //..................................................................................................

        //..............................Communication............................................................

        case "communication_CommunicationSrialInit": {
            const cspn =
                getInputOrFieldValue(block, "CS_PORT_NO", blocks) ||
                getMenuValueFromBlock(block, "CS_PORT_NO", blocks);
            const brate =
                getInputOrFieldValue(block, "BAUD_RATE", blocks) ||
                getMenuValueFromBlock(block, "BAUD_RATE", blocks);
            const csptx =
                getInputOrFieldValue(block, "CS_PORT_TX", blocks) ||
                getMenuValueFromBlock(block, "CS_PORT_TX", blocks);
            const csprx =
                getInputOrFieldValue(block, "CS_PORT_RX", blocks) ||
                getMenuValueFromBlock(block, "CS_PORT_RX", blocks);
            setup_uartno = cspn;
            setup_baudi = brate;
            setup_tx = csptx;
            setup_rx = csprx;
            line = `${indent}uart${cspn} = UART(${cspn}, baudrate = ${brate} , tx = ${csptx} , rx = ${csprx})\n`;
            break;
        }

        case "communication_CommunicationSrialSend": {
            const cssd = getInputOrFieldValue(block, "CS_SEND_DATA", blocks);
            const cspn =
                getInputOrFieldValue(block, "CS_PORT_NO", blocks) ||
                getMenuValueFromBlock(block, "CS_PORT_NO", blocks);

            line = `${indent}uart${cspn}.write("${cssd}")\n`;
            break;
        }

        case "communication_CommunicationSCDAvalability": {
            const cspn =
                getInputOrFieldValue(block, "CS_PORT_NO", blocks) ||
                getMenuValueFromBlock(block, "CS_PORT_NO", blocks);

            line = `uart${cspn}.any()`;
            break;
        }

        case "communication_CommunicationSRD": {
            const cspn =
                getInputOrFieldValue(block, "CS_PORT_NO", blocks) ||
                getMenuValueFromBlock(block, "CS_PORT_NO", blocks);

            line = `uart${cspn}.read().decode('utf-8')`;
            break;
        }

        case "communication_CommunicationSRCDR": {
            const cspn =
                getInputOrFieldValue(block, "CS_PORT_NO", blocks) ||
                getMenuValueFromBlock(block, "CS_PORT_NO", blocks);
            const csdtc = getInputOrFieldValue(
                block,
                "CS_DATA_TO_COMPARE",
                blocks,
            );
            const newcsdtc = csdtc.replace(/^['"]|['"]$/g, "");
            line = `uart${cspn}.read().decode('utf-8') == '${newcsdtc}'`;
            break;
        }

        case "communication_CommunicationTerminalPrint": {
            const cspd =
                getInputOrFieldValue(block, "CS_PRINT_DATA", blocks) ||
                getMenuValueFromBlock(block, "CS_PRINT_DATA", blocks);

            line = `${indent}print(${cspd})\n`;
            break;
        }

        //..................................................................................................

        // Fallback
        default:
            line = `${indent}# ${block.opcode}\n`;
    }
    return line;
};

// const processBlockRecursively = (
//     blockId,
//     blocks,
//     processed,
//     level = 0,
//     usedOpcodes,
// ) => {
//     if (processed.has(blockId) || !blockId) return "";
//     const block = blocks.getBlock(blockId);
//     if (!block) return "";
//     processed.add(blockId);

//     if (block.opcode) usedOpcodes.add(block.opcode);

//     let result = convertBlockToPython(block, blocks, level);

//     if (block.next) {
//         result += processBlockRecursively(
//             block.next,
//             blocks,
//             processed,
//             level,
//             usedOpcodes,
//         );
//     }

//     ["SUBSTACK", "SUBSTACK1", "SUBSTACK2"].forEach((name) => {
//         if (block.inputs?.[name]?.block) {
//             result += processBlockRecursively(
//                 block.inputs[name].block,
//                 blocks,
//                 processed,
//                 level + 1,
//                 usedOpcodes,
//             );
//         }
//     });

//     if (block.inputs?.CONDITION?.block) {
//         result += processBlockRecursively(
//             block.inputs.CONDITION.block,
//             blocks,
//             processed,
//             level,
//             usedOpcodes,
//         );
//     }

//     return result;
// };
// === UPDATED: processBlockRecursively (make usedOpcodes optional) ===
const processBlockRecursively = (
    blockId,
    blocks,
    processed,
    level = 0,
    usedOpcodes = null,
) => {
    if (processed.has(blockId) || !blockId) return "";
    const block = blocks.getBlock(blockId);
    if (!block) return "";
    processed.add(blockId);

    if (block.opcode && usedOpcodes !== null) {
        usedOpcodes.add(block.opcode);
    }

    let result = convertBlockToPython(block, blocks, level);

    if (block.next) {
        result += processBlockRecursively(
            block.next,
            blocks,
            processed,
            level,
            usedOpcodes,
        );
    }

    // Only process SUBSTACK generically if NOT control_if or control_if_else
    const isIfBlock =
        block.opcode === "control_if" ||
        block.opcode === "control_if_else" ||
        block.opcode === "control_repeat";
    if (!isIfBlock) {
        ["SUBSTACK", "SUBSTACK1", "SUBSTACK2"].forEach((name) => {
            if (block.inputs?.[name]?.block) {
                result += processBlockRecursively(
                    block.inputs[name].block,
                    blocks,
                    processed,
                    level + 1,
                    usedOpcodes,
                );
            }
        });
    }

    // Only process CONDITION generically if NOT an if block
    if (!isIfBlock && block.inputs?.CONDITION?.block) {
        result += processBlockRecursively(
            block.inputs.CONDITION.block,
            blocks,
            processed,
            level,
            usedOpcodes,
        );
    }

    return result;
};
export const blocksToPython = (vm) => {
    if (!vm?.runtime) return "# No project loaded\n";

    const usedOpcodes = new Set();
    let mainCode = "";
    let hasScripts = false;

    // Generate code and collect used opcodes
    vm.runtime.targets.forEach((target) => {
        const scripts = target.blocks._blocks;

        Object.values(scripts).forEach((block) => {
            const isHat =
                !block.parent &&
                (block.opcode?.startsWith("event_") ||
                    block.opcode === "esp32serial_whenEsp32Start");

            if (isHat) {
                hasScripts = true;
                const blockId =
                    block.id ||
                    Object.keys(scripts).find((id) => scripts[id] === block);
                // mainCode += `# Sprite: ${target.getName()}\n`;
                mainCode += processBlockRecursively(
                    blockId,
                    target.blocks,
                    new Set(),
                    0,
                    usedOpcodes,
                );
                mainCode += "\n";
            }
        });
    });

    if (!hasScripts) return "# No scripts found\n";

    // Smart imports
    let preambleimport = `# This text based code is generated by Cublocks\n\n`;
    preambleimport += `# Imported modules\n`;
    let preamblesetup = `# Setups\n`;

    // const esp32Used = [...usedOpcodes].some((op) =>
    //     [
    //         // "esp32serial_whenEsp32Start",
    //     ].includes(op),
    // );

    // if (esp32Used) {
    //     preambleimport += `from machine import Pin \n`;
    //     preamblesetup += `led2 = Pin(2, Pin.OUT)\n`;
    // }

    //....................................esp32..............................................................
    const esp32Used = [...usedOpcodes].some((op) =>
        [
            "esp32serial_whenEsp32Start",
            "esp32serial_Esp32DigitalWrite",
            "esp32serial_Esp32AnalogWrite",
            "esp32serial_Esp32DigitalRead",
            "esp32serial_Esp32AnalogRead",
        ].includes(op),
    );

    if (esp32Used) {
        preambleimport += `from machine import Pin, PWM, ADC\n`;
    }

    //..................................................................................................
    //.................................Actuators.............................................
    const actuatorsmotorUsed = [...usedOpcodes].some((op) =>
        ["actuators_ActuatorMoveMotor", "actuators_ActuatorStopMotor"].includes(
            op,
        ),
    );

    if (actuatorsmotorUsed || setup_ifmovmotor) {
        setup_ifmovmotor = 0;
        preambleimport += `from motor_module import m1, m2, m3, m4\n`;
        // preamblesetup += `motor1 = L293D(enable_pin = 23, in1_pin = 13, in2_pin = 5)\n`;
        // preamblesetup += `motor2 = L293D(enable_pin = 25, in1_pin = 19, in2_pin = 4)\n`;
        // preamblesetup += `motor3 = L293D(enable_pin = 16, in1_pin = 12, in2_pin = 17)\n`;
        // preamblesetup += `motor4 = L293D(enable_pin = 27, in1_pin = 2, in2_pin = 26)\n`;
        // preamblesetup += `motor1 = L293D(enable_pin = 27,M_id = 1)\n`;
        // preamblesetup += `motor2 = L293D(enable_pin = 16,M_id = 2)\n`;
        // preamblesetup += `motor3 = L293D(enable_pin = 23,M_id = 3)\n`;
        // preamblesetup += `motor4 = L293D(enable_pin = 25,M_id = 4)\n`;
    }

    const actuatorsservoUsed = [...usedOpcodes].some((op) =>
        ["actuators_ActuatorMoveServo"].includes(op),
    );

    if (actuatorsservoUsed || setup_servoif) {
        setup_servoif = 0;
        preambleimport += `from motor_module import ServoMotor\n`;
        preamblesetup += `servo${setup_servopin} = ServoMotor(${setup_servopin})\n`;
    }

    //..................................................................................................

    //.................................Sensors.............................................
    const sensorsTouchUsed = [...usedOpcodes].some((op) =>
        ["sensors_TouchSensorRead"].includes(op),
    );

    if (sensorsTouchUsed || reporterTouch) {
        reporterTouch = 0;
        preambleimport += `from machine import TouchPad\n`;
        preamblesetup += `touch${setup_touchpin} = TouchPad(Pin(${setup_touchpin}))\n`;
    }

    const sensorsdhtUsed = [...usedOpcodes].some((op) =>
        ["sensors_DHTSensorRead", "sensors_DHTSensorMesure"].includes(op),
    );

    if (sensorsdhtUsed || setup_ifdhtmeasure) {
        setup_ifdhtmeasure = 0;
        preambleimport += `import dht\n`;
        preamblesetup += `sensor = dht.${setup_ghttype}(Pin(${setup_dhtpin}))\n`;
    }

    const sensorsultrasonicUsed = [...usedOpcodes].some((op) =>
        [
            "sensors_UltrasonicSensorRead",
            "sensors_UltrasonicSensorMeasure",
        ].includes(op),
    );

    if (sensorsultrasonicUsed || setup_ifultrasonic) {
        setup_ifultrasonic = 0;
        preambleimport += `from machine import time_pulse_us\nimport time\n`;
        preamblesetup += `
def create_ultrasonic_sensor(trigger_pin, echo_pin):
    trig = Pin(trigger_pin, Pin.OUT)
    echo = Pin(echo_pin, Pin.IN)

    data = {"last_distance": -1.00}

    def measure():
        trig.value(0)
        time.sleep_us(2)
        trig.value(1)
        time.sleep_us(10)
        trig.value(0)

        duration = time_pulse_us(echo, 1, 30000)

        if duration < 0:
            data["last_distance"] = -1.00
        else:
            data["last_distance"] = (duration * 0.0343) / 2
            
    def distance():
        return "{:.2f}".format(data["last_distance"])
    
    class FunctionalSensor: 
        pass
        
    obj = FunctionalSensor()
    obj.measure = measure
    obj.distance = distance
    return obj

sensor = create_ultrasonic_sensor(trigger_pin=${setup_hcsrtpin}, echo_pin=${setup_hcsrepin})\n`;
    }

    //..................................................................................................

    //....................................LINK..............................................................
    const linkbleenUsed = [...usedOpcodes].some((op) =>
        ["link_LinkBLEname"].includes(op),
    );

    if (linkbleenUsed) {
        //|| setup_iflinkble) {
        //setup_iflinkble = 0;
        preambleimport += `from link_module import LinkBLE\n`;
        preamblesetup += `ble = LinkBLE(${setup_blename})\n`;
    }

    const linkbrighUsed = [...usedOpcodes].some((op) =>
        ["link_LinkBrightnessControl"].includes(op),
    );

    if (linkbrighUsed || setup_iflinkbright) {
        setup_iflinkbright = 0;
        preambleimport += `from brightness_module import BrightnessControl\n`;
        preamblesetup += `brightness = BrightnessControl(ble)\n`;
    }

    const linkgpadUsed = [...usedOpcodes].some((op) =>
        ["link_LinkGamepadPState"].includes(op),
    );

    if (linkgpadUsed || reportergps) {
        reportergps = 0;
        preambleimport += `from gamepadmult_module import GamepadControl\n`;
        preamblesetup += `gamepad = GamepadControl(ble)\n`;
    }
    const linkterminalUsed = [...usedOpcodes].some((op) =>
        [
            "link_LinkSendToTerminal",
            "link_LinkisDFTerminal",
            "link_LinkGetDFTerminal",
        ].includes(op),
    );

    if (linkterminalUsed || reporterLTerminal || setup_iflinksendterm) {
        reporterLTerminal = 0;
        setup_iflinksendterm = 0;
        preambleimport += `from terminal_module import Terminal\n`;
        preamblesetup += `terminal = Terminal(ble)\n`;
    }
    //..................................................................................................

    //....................................Communication..............................................................
    const communicationUsed = [...usedOpcodes].some((op) =>
        [
            "communication_CommunicationSrialInit",
            "communication_CommunicationSrialSend",
            "communication_CommunicationSCDAvalability",
            "communication_CommunicationSRD",
            "communication_CommunicationSRCDR",
        ].includes(op),
    );

    if (
        communicationUsed ||
        reporterCsda ||
        setup_ifcomcomserinit ||
        setup_ifcomcomsersend
    ) {
        setup_ifcomcomsersend = 0;
        setup_ifcomcomserinit = 0;
        reporterCsda = 0;
        preambleimport += `from machine import UART\n`;
        preamblesetup += `uart${setup_uartno} = UART(${setup_uartno},baudirate = ${setup_baudi},tx = ${setup_tx},rx = ${setup_rx})\n`;
    }
    //..................................................................................................

    //...............................Control_Wait...................................................................
    const waitUsed = [...usedOpcodes].some((op) =>
        ["control_wait"].includes(op),
    );
    if (waitUsed || setup_wait) {
        setup_wait = 0;
        preambleimport += `from time import sleep \n`;
    }
    //..................................................................................................
    return (
        preambleimport +
        "\n\n" +
        preamblesetup +
        "\n\n" +
        mainCode.trim() +
        "\n"
    );
};
