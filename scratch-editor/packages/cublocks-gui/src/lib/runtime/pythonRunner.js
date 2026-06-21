export const runPython = async (code) => {
    try {
        const output = [];
        const variables = {};

        const lines = code.split("\n");

        for (let index = 0; index < lines.length; index++) {
            const line = lines[index].trim();

            if (!line) continue;

            // for i in range(3):
            const loopMatch = line.match(
                /^for\s+([a-zA-Z_]\w*)\s+in\s+range\((\d+)\):$/,
            );

            if (loopMatch) {
                const loopVar = loopMatch[1];
                const loopCount = Number(loopMatch[2]);

                const nextLine = lines[index + 1];

                if (!nextLine || !nextLine.startsWith("    ")) {
                    output.push("Invalid loop body indentation");
                    continue;
                }

                const loopBody = nextLine.trim();

                for (let i = 0; i < loopCount; i++) {
                    variables[loopVar] = i;

                    const printMatch = loopBody.match(/^print\((.+)\)$/);

                    if (printMatch) {
                        let expression = printMatch[1].trim();

                        if (variables.hasOwnProperty(expression)) {
                            output.push(String(variables[expression]));
                        } else {
                            output.push(expression);
                        }
                    }
                }

                index++;
                continue;
            }

            // Variable assignment
            const assignMatch = line.match(/^([a-zA-Z_]\w*)\s*=\s*(.+)$/);

            if (assignMatch) {
                const variableName = assignMatch[1];
                const variableValue = assignMatch[2];

                if (!isNaN(variableValue)) {
                    variables[variableName] = Number(variableValue);
                } else if (
                    variableValue.startsWith('"') &&
                    variableValue.endsWith('"')
                ) {
                    variables[variableName] = variableValue.slice(1, -1);
                }

                continue;
            }

            // print(...)
            const printMatch = line.match(/^print\((.+)\)$/);

            if (printMatch) {
                let expression = printMatch[1].trim();

                if (
                    (expression.startsWith('"') &&
                        expression.endsWith('"')) ||
                    (expression.startsWith("'") &&
                        expression.endsWith("'"))
                ) {
                    output.push(expression.slice(1, -1));
                    continue;
                }

                if (variables.hasOwnProperty(expression)) {
                    output.push(String(variables[expression]));
                    continue;
                }

                try {
                    let evalExpression = expression;

                    Object.keys(variables).forEach((key) => {
                        evalExpression = evalExpression.replaceAll(
                            key,
                            variables[key],
                        );
                    });

                    const result = Function(
                        `"use strict"; return (${evalExpression})`,
                    )();

                    output.push(String(result));
                    continue;
                } catch {
                    output.push(`Unsupported expression: ${expression}`);
                }
            }
        }

        if (output.length === 0) {
            output.push("Program executed successfully.");
        }

        return {
            success: true,
            output,
        };
    } catch (error) {
        return {
            success: false,
            output: [String(error)],
        };
    }
};