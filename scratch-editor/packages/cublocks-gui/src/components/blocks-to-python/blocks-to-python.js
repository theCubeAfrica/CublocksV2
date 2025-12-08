// src/lib/blocks-to-python.js
// Full smart Scratch → Python code generator
// Only imports modules when blocks are actually used!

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

let esp32serial_sendtext;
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

        // Motion
        case "motion_movesteps":
            const steps = getInputValue(block.inputs?.STEPS, blocks) || 10;
            line = `${indent}move(${steps})\n`;
            break;
        case "motion_turnright":
            const degR = getInputValue(block.inputs?.DEGREES, blocks) || 15;
            line = `${indent}turn_right(${degR})\n`;
            break;
        case "motion_turnleft":
            const degL = getInputValue(block.inputs?.DEGREES, blocks) || 15;
            line = `${indent}turn_left(${degL})\n`;
            break;
        case "motion_gotoxy":
            const x = getInputValue(block.inputs?.X, blocks) || 0;
            const y = getInputValue(block.inputs?.Y, blocks) || 0;
            line = `${indent}go_to_position(${x}, ${y})\n`;
            break;

        // Looks
        case "looks_say":
            const msg =
                getInputValue(block.inputs?.MESSAGE, blocks) || "Hello!";
            line = `${indent}say("${msg}")\n`;
            break;
        case "looks_sayforsecs":
            const msgSec =
                getInputValue(block.inputs?.MESSAGE, blocks) || "Hello!";
            const secs = getInputValue(block.inputs?.SECONDS, blocks) || 2;
            line = `${indent}say("${msgSec}", ${secs})\n`;
            break;

        // Control
        case "control_wait":
            const wait = getInputValue(block.inputs?.DURATION, blocks) || 1;
            line = `${indent}sleep(${wait})\n `;
            break;

        case "control_repeat":
            const times = getInputValue(block.inputs?.TIMES, blocks) || 10;
            line = `${indent}for _ in range(${times}):\n`;
            break;
        case "control_forever":
            line = `${indent}while True:\n`;
            break;
        case "control_if":
            line = `${indent}if condition:\n`;
            break;
        case "control_if_else":
            line = `${indent}if condition:\n${indent}else:\n`;
            break;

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

        // case "esp32serial_Esp32AnalogWrite": {
        //     const pwmPin = getMenuValueFromBlock(
        //         block,
        //         "ESP_PWMPIN_OUT",
        //         blocks,
        //     );
        //     const pwmVal = getMenuValueFromBlock(
        //         block,
        //         "ESP_DPIN_OUT_VALUE",
        //         blocks,
        //     );

        //     line = `${indent}PWM(Pin(${pwmPin})).duty(${pwmVal})\n`;
        //     break;
        // }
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
            line = `${indent}Pin(${dIn}, Pin.IN).value()\n`;
            break;
        }

        case "esp32serial_Esp32AnalogRead": {
            const aIn = getMenuValueFromBlock(block, "ESP_APIN_IN", blocks);
            line = `${indent}ADC(Pin(${aIn})).read()\n`;
            break;
        }

        case "esp32serial_whenEsp32Start":
            line = `${indent}# When ESP32 Start\n`;
            break;

        // Fallback
        default:
            line = `${indent}# ${block.opcode}\n`;
    }
    return line;
};

const processBlockRecursively = (
    blockId,
    blocks,
    processed,
    level = 0,
    usedOpcodes,
) => {
    if (processed.has(blockId) || !blockId) return "";
    const block = blocks.getBlock(blockId);
    if (!block) return "";
    processed.add(blockId);

    if (block.opcode) usedOpcodes.add(block.opcode);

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

    if (block.inputs?.CONDITION?.block) {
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
    const esp32Used = [...usedOpcodes].some((op) =>
        [
            "esp32serial_whenEsp32Start",
            "Esp32DigitalWrite",
            "Esp32AnalogWrite",
            "Esp32DigitalRead",
            "Esp32AnalogRead",
        ].includes(op),
    );

    if (esp32Used) {
        preambleimport += `from machine import Pin, PWM, ADC\n`;
    }

    const waitUsed = [...usedOpcodes].some((op) =>
        ["control_wait"].includes(op),
    );
    if (waitUsed) {
        preambleimport += `from time import sleep \n`;
    }

    const motionUsed = [...usedOpcodes].some((op) =>
        [
            "motion_movesteps",
            "motion_turnright",
            "motion_turnleft",
            "motion_gotoxy",
        ].includes(op),
    );

    if (motionUsed) {
        preambleimport += `from turtle_graphics import move, turn_right, turn_left, go_to_position\n\n`;
    }

    return (
        preambleimport +
        "\n\n" +
        preamblesetup +
        "\n\n" +
        mainCode.trim() +
        "\n"
    );
};
