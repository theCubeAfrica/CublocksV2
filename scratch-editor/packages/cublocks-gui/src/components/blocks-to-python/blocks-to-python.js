// 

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

const convertBlockToPython = (block, blocks, indentLevel = 0) => {
    if (!block || !block.opcode) return "";

    const indent = "    ".repeat(indentLevel);
    let line = "";

    switch (block.opcode) {
        case "event_whenflagclicked":
            line = `${indent}when flag frank clicked:\n`;
            break;
        case "event_whenkeypressed":
            const key = block.fields?.KEY_OPTION?.value || "space";
            line = `${indent}when key "${key}" pressed:\n`;
            break;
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
        case "looks_think":
            const think =
                getInputValue(block.inputs?.MESSAGE, blocks) || "Hmm...";
            line = `${indent}think("${think}")\n`;
            break;
        case "control_wait":
            const wait = getInputValue(block.inputs?.DURATION, blocks) || 1;
            line = `${indent}wait(${wait})\n`;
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
        case "control_repeat_until":
            line = `${indent}while not condition:\n`;
            break;
        case "operator_add":
            const a1 = getInputValue(block.inputs?.NUM1, blocks) || 0;
            const a2 = getInputValue(block.inputs?.NUM2, blocks) || 0;
            line = `${indent}${a1} + ${a2}\n`;
            break;
        // Add more blocks here easily in the future!
        default:
            line = `${indent}# ${block.opcode}\n`;
    }
    return line;
};

const processBlockRecursively = (blockId, blocks, processed, level = 0) => {
    if (processed.has(blockId) || !blockId) return "";
    const block = blocks.getBlock(blockId);
    if (!block) return "";
    processed.add(blockId);

    let result = convertBlockToPython(block, blocks, level);

    if (block.next) {
        result += processBlockRecursively(block.next, blocks, processed, level);
    }

    ["SUBSTACK", "SUBSTACK1", "SUBSTACK2"].forEach((name) => {
        if (block.inputs?.[name]?.block) {
            result += processBlockRecursively(
                block.inputs[name].block,
                blocks,
                processed,
                level + 1,
            );
        }
    });

    if (block.inputs?.CONDITION?.block) {
        result += processBlockRecursively(
            block.inputs.CONDITION.block,
            blocks,
            processed,
            level,
        );
    }

    return result;
};

export const blocksToPython = (vm) => {
    if (!vm?.runtime) return "# No project loaded\n";

    let code = "# Generated from Scratch blocks\n\n";
    let hasScripts = false;

    vm.runtime.targets.forEach((target) => {
        const isStage = target.isStage;
        code += isStage
            ? "# Stage scripts\n"
            : `# Sprite: ${target.getName()}\n`;

        const scripts = target.blocks._blocks;
        const processed = new Set();

        Object.values(scripts).forEach((block) => {
            if (!block.parent && block.opcode?.startsWith("event_")) {
                hasScripts = true;
                const blockId =
                    block.id ||
                    Object.keys(scripts).find((id) => scripts[id] === block);
                code += processBlockRecursively(
                    blockId,
                    target.blocks,
                    processed,
                    0,
                );
                code += "\n";
            }
        });
        code += "\n";
    });

    return hasScripts ? code.trim() + "\n" : "# No event blocks found\n";
};
