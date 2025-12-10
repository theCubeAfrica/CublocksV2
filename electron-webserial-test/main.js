const { app, BrowserWindow, session } = require("electron");

function createWindow() {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      nodeIntegration: false, // Keep it secure
      contextIsolation: true,
    },
  });

  win.loadFile("index.html");

  // --- Web Serial API handling ---
  const ses = win.webContents.session;

  // Automatically grant serial permission
  ses.setPermissionCheckHandler(
    (webContents, permission) => permission === "serial"
  );

  // Or use setDevicePermissionHandler for more control
  // ses.setDevicePermissionHandler((details) => details.deviceType === 'serial');

  // Handle port selection (auto-select the first available port)
  ses.on("select-serial-port", (event, portList, webContents, callback) => {
    event.preventDefault();
    if (portList.length > 0) {
      console.log("Available ports:", portList);
      callback(portList[0].portId); // Select first port
    } else {
      callback(""); // No port selected
    }
  });

  // Optional: react to plug/unplug (only fires after requestPort)
  ses.on("serial-port-added", (event, port) => {
    console.log("Serial port added:", port);
  });

  ses.on("serial-port-removed", (event, port) => {
    console.log("Serial port removed:", port);
  });
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
