export const resolveFileLanguage = (filename: string) => {
    const ext = filename.split(".").pop()?.toLowerCase();

    switch (ext) {
        case "py":
            return {
                language: "micropython",
                kernel: "micropython",
            };

        case "js":
            return {
                language: "javascript",
                kernel: "javascript",
            };

        case "html":
            return {
                language: "html",
                kernel: "html",
            };

        case "css":
            return {
                language: "css",
                kernel: "css",
            };

        case "json":
            return {
                language: "json",
                kernel: "json",
            };

        default:
            return {
                language: "text",
                kernel: "text",
            };
    }
};