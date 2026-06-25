export const parseInputStatements = (code) => {
    const lines = code.split("\n");

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];

        const match = line.match(
            /^\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*input\((.*)\)\s*$/,
        );

        if (match) {
            return {
                hasInput: true,
                lineIndex: i,
                variableName: match[1],
                prompt: match[2] || '"Input:"',
                lines,
            };
        }
    }

    return {
        hasInput: false,
        lines,
    };
};
