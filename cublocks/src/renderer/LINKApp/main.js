const { app, BrowserWindow, ipcMain } = require("electron/main");
const path = require("node:path");

let bluetoothPinCallback;
let selectBluetoothCallback;
let deviceWindow;
let isDeviceSelected = false; // Track if a device selection is in progress

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      nodeIntegration: true, // Enable Node.js integration
      contextIsolation: false, // Disable context isolation
    },
  });

  // Set Bluetooth permission
  mainWindow.webContents.session.setPermissionRequestHandler(
    (webContents, permission, callback) => {
      if (permission === "bluetooth") {
        callback(true); // Grant Bluetooth permission
      } else {
        callback(false); // Deny other permissions
      }
    }
  );

  mainWindow.webContents.on(
    "select-bluetooth-device",
    (event, deviceList, callback) => {
      event.preventDefault();
      // Only proceed if a device selection is not in progress
      if (isDeviceSelected) return;

      selectBluetoothCallback = callback;
      console.log("Available devices:", JSON.stringify(deviceList, null, 2)); // Detailed logging

      // Create or update pop-up window for device selection
      if (!deviceWindow) {
        deviceWindow = new BrowserWindow({
          width: 400,
          height: 300,
          parent: mainWindow,
          modal: true,
          webPreferences: {
            nodeIntegration: true, // Enable Node.js integration
            contextIsolation: false, // Disable context isolation
          },
        });
        deviceWindow.loadFile("devices.html");
        deviceWindow.on("closed", () => {
          deviceWindow = null;
          if (!isDeviceSelected) {
            selectBluetoothCallback(""); // Cancel selection if window is closed
            selectBluetoothCallback = null;
            isDeviceSelected = false;
          }
        });
      }

      // Send device list to pop-up window
      deviceWindow.webContents.send("bluetooth-device-list", deviceList);
    }
  );

  ipcMain.on("select-bluetooth-device", (event, deviceId) => {
    if (selectBluetoothCallback && !isDeviceSelected) {
      isDeviceSelected = true; // Mark as selected
      selectBluetoothCallback(deviceId);
      selectBluetoothCallback = null; // Clear callback
      if (deviceWindow) {
        deviceWindow.close();
        deviceWindow = null;
      }
      // Reset isDeviceSelected after selection to allow future scans
      setTimeout(() => {
        isDeviceSelected = false;
      }, 0);
    }
  });

  ipcMain.on("cancel-bluetooth-request", (event) => {
    if (selectBluetoothCallback && !isDeviceSelected) {
      isDeviceSelected = true; // Prevent further calls
      selectBluetoothCallback("");
      selectBluetoothCallback = null;
      if (deviceWindow) {
        deviceWindow.close();
        deviceWindow = null;
      }
      // Reset isDeviceSelected after cancellation
      setTimeout(() => {
        isDeviceSelected = false;
      }, 0);
    }
  });

  ipcMain.on("bluetooth-pairing-response", (event, response) => {
    if (bluetoothPinCallback) {
      bluetoothPinCallback(response);
    }
  });

  mainWindow.webContents.session.setBluetoothPairingHandler(
    (details, callback) => {
      bluetoothPinCallback = callback;
      mainWindow.webContents.send("bluetooth-pairing-request", details);
    }
  );

  // Open DevTools for debugging
  mainWindow.webContents.openDevTools();

  //mainWindow.loadFile("index.html");
  mainWindow.loadFile("./LinkWebdist/index.html");
}

app.whenReady().then(() => {
  createWindow();

  app.on("activate", function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", function () {
  if (process.platform !== "darwin") app.quit();
});
