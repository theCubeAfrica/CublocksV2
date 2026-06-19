export const buildTree = (files) => {
    const root = {};

    files.forEach((file) => {
        const parts = file.path.split("/");
        let current = root;

        parts.forEach((part, index) => {
            const isFile = index === parts.length - 1;

            if (isFile) {
                current[part] = file;
            } else {
                current[part] = current[part] || {};
                current = current[part];
            }
        });
    });

    return root;
};
