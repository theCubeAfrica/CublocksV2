import React, { useState, useEffect } from "react";
import { useSerialQueue } from "./SerialJobQueue";
import { ipcRenderer } from "electron";

export default function FileManager() {
    const { enqueue, isBusy } = useSerialQueue();
    const [content, setContent] = useState("");

    const uploadFile = (filename, fileContent) => {
        enqueue(async () => {
            console.log("Uploading file...", filename);
            await ipcRenderer.invoke("mp:upload", filename, fileContent);
            console.log("Upload finished:", filename);
        });
    };

    const runCode = (code) => {
        enqueue(async () => {
            console.log("Running code...");
            await ipcRenderer.invoke("mp:runCode", code);
            console.log("Code executed");
        });
    };

    const resetBoard = () => {
        enqueue(async () => {
            console.log("Resetting board...");
            ipcRenderer.send("mp:reset");
            console.log("Board reset done");
        });
    };

    return (
        <div>
            <button
                disabled={isBusy()}
                onClick={() => uploadFile("main.py", content)}
            >
                Upload
            </button>
            <button disabled={isBusy()} onClick={() => runCode(content)}>
                Run
            </button>
            <button disabled={isBusy()} onClick={resetBoard}>
                Reset
            </button>
            <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
            />
            {isBusy() && (
                <div style={{ color: "orange" }}>
                    Serial busy, please wait...
                </div>
            )}
        </div>
    );
}
