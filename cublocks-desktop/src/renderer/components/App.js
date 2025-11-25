import React from "react";
import ReplTerminal from "./components/ReplTerminal";

export default function App() {
    return (
        <div className="p-4">
            <h1 className="font-bold text-xl mb-3">MicroPython REPL</h1>
            <ReplTerminal />
        </div>
    );
}
