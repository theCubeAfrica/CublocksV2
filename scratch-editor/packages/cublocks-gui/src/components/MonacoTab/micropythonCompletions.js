import { micropythonDocs } from "./micropythonDocs";
import { cublocksDocs } from "./cublocksDocs";
import { cublocksSuggestions } from "./cublocksCompletions";

export const registerMicroPythonCompletions = (monaco) => {
    monaco.languages.registerCompletionItemProvider("python", {
        provideCompletionItems: () => {
            const micropythonSuggestions = [
                // machine classes
                {
                    label: "Pin",
                    kind: monaco.languages.CompletionItemKind.Class,
                    insertText: "Pin(${1:pin}, Pin.OUT)",
                    insertTextRules:
                        monaco.languages.CompletionItemInsertTextRule
                            .InsertAsSnippet,
                    documentation: "MicroPython Pin class",
                },
                {
                    label: "PWM",
                    kind: monaco.languages.CompletionItemKind.Class,
                    insertText: "PWM(${1:pin})",
                    insertTextRules:
                        monaco.languages.CompletionItemInsertTextRule
                            .InsertAsSnippet,
                    documentation: "MicroPython PWM class",
                },
                {
                    label: "ADC",
                    kind: monaco.languages.CompletionItemKind.Class,
                    insertText: "ADC(${1:pin})",
                    insertTextRules:
                        monaco.languages.CompletionItemInsertTextRule
                            .InsertAsSnippet,
                    documentation: "MicroPython ADC class",
                },
                {
                    label: "Timer",
                    kind: monaco.languages.CompletionItemKind.Class,
                    insertText: "Timer(${1:id})",
                    insertTextRules:
                        monaco.languages.CompletionItemInsertTextRule
                            .InsertAsSnippet,
                },
                {
                    label: "UART",
                    kind: monaco.languages.CompletionItemKind.Class,
                    insertText: "UART(${1:id}, baudrate=${2:115200})",
                    insertTextRules:
                        monaco.languages.CompletionItemInsertTextRule
                            .InsertAsSnippet,
                    documentation: "MicroPython UART class",
                },

                // Pin constants
                {
                    label: "Pin.OUT",
                    kind: monaco.languages.CompletionItemKind.Enum,
                    insertText: "Pin.OUT",
                },
                {
                    label: "Pin.IN",
                    kind: monaco.languages.CompletionItemKind.Enum,
                    insertText: "Pin.IN",
                },
                {
                    label: "Pin.PULL_UP",
                    kind: monaco.languages.CompletionItemKind.Enum,
                    insertText: "Pin.PULL_UP",
                },
                {
                    label: "Pin.PULL_DOWN",
                    kind: monaco.languages.CompletionItemKind.Enum,
                    insertText: "Pin.PULL_DOWN",
                },

                // Methods
                {
                    label: "value",
                    kind: monaco.languages.CompletionItemKind.Method,
                    insertText: "value(${1})",
                    insertTextRules:
                        monaco.languages.CompletionItemInsertTextRule
                            .InsertAsSnippet,
                    documentation: "Read or write pin value",
                },
                {
                    label: "on",
                    kind: monaco.languages.CompletionItemKind.Method,
                    insertText: "on()",
                    documentation: "Turn pin ON",
                },
                {
                    label: "off",
                    kind: monaco.languages.CompletionItemKind.Method,
                    insertText: "off()",
                    documentation: "Turn pin OFF",
                },

                // network
                {
                    label: "WLAN",
                    kind: monaco.languages.CompletionItemKind.Class,
                    insertText: "WLAN(${1:network.STA_IF})",
                    insertTextRules:
                        monaco.languages.CompletionItemInsertTextRule
                            .InsertAsSnippet,
                    documentation: "Wireless LAN interface",
                },

                // time
                {
                    label: "sleep",
                    kind: monaco.languages.CompletionItemKind.Function,
                    insertText: "sleep(${1:1})",
                    insertTextRules:
                        monaco.languages.CompletionItemInsertTextRule
                            .InsertAsSnippet,
                    documentation: "Pause execution in seconds",
                },
                {
                    label: "sleep_ms",
                    kind: monaco.languages.CompletionItemKind.Function,
                    insertText: "sleep_ms(${1:1000})",
                    insertTextRules:
                        monaco.languages.CompletionItemInsertTextRule
                            .InsertAsSnippet,
                    documentation: "Pause execution in milliseconds",
                },
            ];

            return {
                suggestions: [
                    ...micropythonSuggestions,
                    ...cublocksSuggestions.map((item) => ({
                        ...item,
                        kind: monaco.languages.CompletionItemKind.Function,
                    })),
                ],
            };
        },
    });
};

export const registerMicroPythonHover = (monaco) => {
    monaco.languages.registerHoverProvider("python", {
        provideHover(model, position) {
            const word = model.getWordAtPosition(position);

            if (!word) return null;

            const doc = micropythonDocs[word.word] || cublocksDocs[word.word];

            if (!doc) return null;

            return {
                range: new monaco.Range(
                    position.lineNumber,
                    word.startColumn,
                    position.lineNumber,
                    word.endColumn,
                ),
                contents: [
                    {
                        value: [
                            `### ${doc.title}`,
                            "",
                            doc.description,
                            "",
                            "**Example:**",
                            "```python",
                            doc.example,
                            "```",
                        ].join("\n"),
                    },
                ],
            };
        },
    });
};
