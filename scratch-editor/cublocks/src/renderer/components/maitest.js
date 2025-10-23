ipcMain.handle("mp:connect", async (_e, path, baud) => {
    await mp.connect(path, baud);
    return true;
});
ipcMain.handle("mp:disconnect", async () => {
    await mp.disconnect();
    return true;
});
ipcMain.on("mp:send", (_e, data) => mp.sendRaw(data));
ipcMain.on("mp:stop", () => mp.stop());
ipcMain.on("mp:reset", () => mp.reset());
mp.on("repl-output", (text) => win?.webContents.send("mp:repl-output", text));
