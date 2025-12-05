// src/lib/blocks-to-python.js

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
        // === Standard Scratch blocks ===
        case "event_whenflagclicked":
            line = `${indent}when flag clicked:\n`;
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
            const msg = getInputValue(block.inputs?.MESSAGE, blocks) || "Hello!";
            line = `${indent}say("${msg}")\n`;
            break;
        case "looks_sayforsecs":
            const msgSec = getInputValue(block.inputs?.MESSAGE, blocks) || "Hello!";
            const secs = getInputValue(block.inputs?.SECONDS, blocks) || 2;
            line = `${indent}say("${msgSec}", ${secs})\n`;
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

        // === YOUR ESP32 SERIAL EXTENSION BLOCKS ===
        case "esp32serial_whenReceived":
            line = `${indent}when ESP32 receives data:\n`;
            break;

        case "esp32serial_connect":
            line = `${indent}connect_to_esp32()\n`;
            break;

        case "esp32serial_disconnect":
            line = `${indent}disconnect_esp32()\n`;
            break;

        case "esp32serial_send":
            const text = getInputValue(block.inputs?.TEXT, blocks) || "hello";
            line = `${indent}send_to_esp32(${text})\n`;
            break;

        case "esp32serialủng_lastMessage":
            line = `${indent}last_esp32_message\n`;  // reporter → used in expressions
            break;

        case "esp32serial_isConnected":
            line = `${indent}esp32_connected\n`;  // boolean reporter
            break;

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

    // Next block
    if (block.next) {
        result += processBlockRecursively(block.next, blocks, processed, level);
    }

    // Substacks (loops, if, etc.)
    ["SUBSTACK", "SUBSTACK1", "SUBSTACK2"].forEach(name => {
        if (block.inputs?.[name]?.block) {
            result += processBlockRecursively(block.inputs[name].block, blocks, processed, level + 1);
        }
    });

    // Conditions (if, repeat until, etc.)
    if (block.inputs?.CONDITION?.block) {
        result += processBlockRecursively(block.inputs.CONDITION.block, blocks, processed, level);
    }

    return result;
};

export const blocksToPython = (vm) => {
    if (!vm?.runtime) return "# No project loaded\n";

    let code = `# Generated from Scratch blocks (with ESP32 Serial support)\n\n`;
    code += `# Note: This is a simulation of your ESP32 code\n`;
    code += `# In real MicroPython on ESP32, use machine.UART or serial web API\n\n`;
    let hasScripts = false;

    vm.runtime.targets.forEach(target => {
        const isStage = target.isStage;
        code += isStage ? "# Stage scripts\n" : `# Sprite: ${target.getName()}\n`;

        const scripts = target.blocks._blocks;
        const processed = new Set();

        Object.values(scripts).forEach(block => {
            if (!block.parent && block.opcode?.startsWith("event_") || block.opcode === "esp32serial_whenReceived") {
                hasScripts = true;
                const blockId = block.id || Object.keys(scripts).find(id => scripts[id] === block);
                code += processBlockRecursively(blockId, target.blocks, processed, 0);
                code += "\n";
            }
        });
        code += "\n";
    });

    // Add helper functions at the top
    const helpers = `
# ESP32 Serial Helper Functions (simulated)
def connect_to_esp32():
    print("Connecting to ESP32 via Web Serial...")
    # In real MicroPython: uart = machine.UART(1, baudrate=115200)

def disconnect_esp32():
    print("Disconnected from ESP32")

def send_to_esp32(message):
    print(f">>> {message}")
    # In real MicroPython: uart.write(message + "\\n")

last_esp32_message = ""
esp32_connected = False

# Simulate incoming data
def simulate_incoming(data):
    global last_esp32_message
    last_esp32_message = data
    print(f"ESP32: {data}")

`.trim() + "\n\n";

    return hasScripts ? helpers + code.trim() + "\n" : "# No event or ESP32 blocks found\n";
};