const { app, BrowserWindow, screen } = require("electron");
const path = require("path");

let mainWindow;

function createWindow() {
  const { width: screenW, height: screenH } =
    screen.getPrimaryDisplay().workAreaSize;

  const MIN_WIDTH = 1000;
  const MIN_HEIGHT = 720;

  const winWidth = Math.max(MIN_WIDTH, screenW);
  const winHeight = Math.max(MIN_HEIGHT, screenH);

  mainWindow = new BrowserWindow({
    width: winWidth,
    height: winHeight,
    minWidth: MIN_WIDTH,
    minHeight: MIN_HEIGHT,
    center: true,
    webPreferences: {
      nodeIntegration: false,
    },
    autoHideMenuBar: true,
    show: false,
  });

  mainWindow.setMenu(null);
  mainWindow.loadFile(path.join(__dirname, "build/index.html"));

  mainWindow.once("ready-to-show", () => mainWindow.show());

  // CLOSE BUTTON → KILL WINDOW + QUIT APP
  mainWindow.on("close", (event) => {
    event.preventDefault(); // stop default close
    mainWindow.destroy(); // ← FORCE KILL (like .kill())
    app.quit(); // ensure process exits
  });
}

app.whenReady().then(createWindow);

app.on("activate", () => {
  if (!mainWindow) createWindow();
});

// Fallback: if window closed another way
app.on("window-all-closed", () => {
  app.quit();
});
