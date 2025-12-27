const { app, BrowserWindow } = require('electron');
const path = require('path');

app.commandLine.appendSwitch('disable-serial-blocklist'); // Show all ports

let mainWindow;

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));

  const session = mainWindow.webContents.session;

  // Always grant serial permission
  session.setPermissionCheckHandler((webContents, permission) => {
    return permission === 'serial';
  });

  // Auto-select known ESP boards, fallback to picker
  session.on('select-serial-port', (event, portList, webContents, callback) => {
    event.preventDefault();

    console.log("Detected ports:", portList);

    const esp32Port = portList.find((port) => {
      if (!port.vendorId || !port.productId) return false;
      const vid = Number(port.vendorId);
      const pid = Number(port.productId);

      // CH340/CH341 – most common
      if (vid === 0x1a86 && (pid === 0x7523 || pid === 0x5523)) return true;
      // CP210x
      if (vid === 0x10c4 && pid === 0xea60) return true;
      // Native USB ESP32-S2/S3/C3/C6/H2
      if (vid === 0x303a) return true;
      // FTDI
      if (vid === 0x0403 && pid === 0x6001) return true;

      return false;
    });

    if (esp32Port) {
      console.log("Auto-selected ESP32 on", esp32Port.portId);
      callback(esp32Port.portId);
    } else {
      console.log("No known ESP32 detected – showing manual selector");
      callback(""); // Triggers native picker if needed
    }
  });

  // Optional: log port changes
  session.on("serial-port-added", (_, port) => console.log("Serial port added:", port));
  session.on("serial-port-removed", (_, port) => console.log("Serial port removed:", port));

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createMainWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});