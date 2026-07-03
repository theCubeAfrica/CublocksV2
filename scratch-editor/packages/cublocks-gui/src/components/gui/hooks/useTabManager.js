import { useMemo, useState } from "react";
import { resolveFileLanguage } from "../../../config/languageResolver";

export default function useTabManager(initialGeneratedCode = "") {
    const initialLanguageConfig = resolveFileLanguage("main.py");

    const [openFiles, setOpenFiles] = useState([
        {
            id: "generated:main.py",
            name: "main.py",
            content: initialGeneratedCode,
            source: "generated",
            dirty: false,
            language: initialLanguageConfig.language,
            kernel: initialLanguageConfig.kernel,
        },
    ]);

    const [activeFile, setActiveFile] = useState("generated:main.py");

    const currentFile = useMemo(
        () => openFiles.find((file) => file.id === activeFile) || openFiles[0],
        [openFiles, activeFile],
    );

    const openOrUpdateTab = (
        name,
        content,
        source = "workspace",
        handle = null,
    ) => {
        const id = `${source}:${name}`;

        setOpenFiles((files) => {
            const existing = files.find((f) => f.id === id);

            if (existing) {
                return files.map((f) =>
                    f.id === id
                        ? {
                              ...f,
                              content,
                              handle: handle ?? f.handle,
                              dirty: false,
                          }
                        : f,
                );
            }

            const languageConfig = resolveFileLanguage(name);

            return [
                ...files,
                {
                    id,
                    name,
                    content,
                    source,
                    handle,
                    dirty: false,
                    language: languageConfig.language,
                    kernel: languageConfig.kernel,
                },
            ];
        });

        setActiveFile(id);
    };

    const closeTab = (fileId) => {
        setOpenFiles((files) => {
            if (files.length === 1) return files;

            const updated = files.filter((f) => f.id !== fileId);

            if (activeFile === fileId && updated.length > 0) {
                setActiveFile(updated[updated.length - 1].id);
            }

            return updated;
        });
    };

    const handleAceCodeChange = (newCode) => {
        setOpenFiles((files) =>
            files.map((file) =>
                file.id === activeFile
                    ? {
                          ...file,
                          content: newCode,
                          dirty: true,
                      }
                    : file,
            ),
        );
    };

    const updateGeneratedCode = (generatedCode) => {
        setOpenFiles((files) =>
            files.map((file) =>
                file.id === "generated:main.py"
                    ? {
                          ...file,
                          content: generatedCode,
                          dirty: false,
                      }
                    : file,
            ),
        );
    };

    // NEW: allows switching between MicroPython and Python for .py files
    const updateFileKernel = (fileId, kernelConfig) => {
        setOpenFiles((files) =>
            files.map((file) =>
                file.id === fileId
                    ? {
                          ...file,
                          language: kernelConfig.language,
                          kernel: kernelConfig.kernel,
                      }
                    : file,
            ),
        );
    };

    return {
        openFiles,
        activeFile,
        currentFile,
        setActiveFile,
        openOrUpdateTab,
        closeTab,
        handleAceCodeChange,
        updateGeneratedCode,
        updateFileKernel,
        setOpenFiles,
    };
}