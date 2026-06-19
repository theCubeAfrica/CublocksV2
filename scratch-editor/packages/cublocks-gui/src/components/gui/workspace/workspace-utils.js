export const buildTree = (files) => {
    const root = {};

    files.forEach((file) => {
        const parts = file.path.split("/");
        let current = root;

        parts.forEach((part, index) => {
            const isLast = index === parts.length - 1;
            const currentPath = parts.slice(0, index + 1).join("/");

            if (isLast && file.kind === "file") {
                current[part] = file;
            } else {
                if (!current[part]) {
                    current[part] = {
                        kind: "directory",
                        name: part,
                        path: currentPath,
                        children: {},
                    };
                }

                current = current[part].children;
            }
        });
    });

    return root;
};
