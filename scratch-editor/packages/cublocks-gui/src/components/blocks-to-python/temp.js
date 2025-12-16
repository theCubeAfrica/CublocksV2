case "control_repeat": {
    const times = // ... your existing logic ...

    line = `${indent}for _ in range(${times}):\n`;

    // Collect opcodes used INSIDE the loop body
    const loopOpcodes = new Set();
    if (block.inputs?.SUBSTACK?.block) {
        line += processBlockRecursively(
            block.inputs.SUBSTACK.block,
            blocks,
            new Set(),
            indentLevel + 1,
            loopOpcodes  // collect here
        );
    }

    // Now use loopOpcodes to trigger imports/setup if needed
    // Example: check if certain opcodes appear inside the loop
    if ([...loopOpcodes].some(op => op.includes("sensors_TouchSensorRead"))) {
        reporterTouch = 1;
    }
    // You can add more checks here for other modules

    return line;
}

case "control_if": {
    const condition = // ... existing ...

    line = `${indent}if ${condition}:\n`;

    const ifOpcodes = new Set();
    if (block.inputs?.SUBSTACK?.block) {
        line += processBlockRecursively(
            block.inputs.SUBSTACK.block,
            blocks,
            new Set(),
            indentLevel + 1,
            ifOpcodes
        );
    }

    // Use opcodes from inside the if-branch
    if ([...ifOpcodes].some(op => op === "sensors_TouchSensorRead")) {
        reporterTouch = 1;
    }
    // Add similar checks for motors, servo, DHT, UART, etc.

    return line;
}

case "control_if_else": {
    const condition = // ... existing ...

    line = `${indent}if ${condition}:\n`;

    const trueOpcodes = new Set();
    if (block.inputs?.SUBSTACK?.block) {
        line += processBlockRecursively(
            block.inputs.SUBSTACK.block,
            blocks,
            new Set(),
            indentLevel + 1,
            trueOpcodes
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
            falseOpcodes
        );
    }

    // Combine both branches
    const elseIfOpcodes = new Set([...trueOpcodes, ...falseOpcodes]);

    if ([...elseIfOpcodes].some(op => op === "sensors_TouchSensorRead")) {
        reporterTouch = 1;
    }
    // Repeat for other features: motors, servo, UART, BLE, etc.

    return line;
}



case "control_if": {
    console.log("Entering if block, collecting body opcodes...");
    const bodyOpcodes = new Set();
    // ... process SUBSTACK with bodyOpcodes
    console.log("Opcodes inside if:", [...bodyOpcodes]);
    // then proceed
}

