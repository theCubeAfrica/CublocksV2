// Insert near the top of the main process file, before creating any BrowserWindow
const { app } = require('electron');

// Disable Chromium extensions to avoid loading user extensions that expect
// Chrome APIs not available (causes permission and runtime errors).
app.commandLine.appendSwitch('disable-extensions');
// Optionally also disable external extensions loading from profile
app.commandLine.appendSwitch('disable-component-extensions-with-background-pages');