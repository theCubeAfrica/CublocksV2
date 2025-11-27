# Cublocks

Visual programming IDE for children aged 3+ that combines Scratch-based game/animation development with physical computing (MicroPython for ESP32/microcontrollers).

## Features

- **Games & Animations**: Scratch-based visual programming for creating games and animations
- **Physical Computing**: Blockly-based MicroPython programming for ESP32 and microcontrollers
- **Project Files**: Save and load projects as `.cube` files
- **Double-click Support**: Open `.cube` files directly by double-clicking them
- **Serial Communication**: Connect to ESP32/Arduino boards via USB
- **Cross-platform**: Available for Windows, macOS, and Linux

## Developer Instructions

### Initial Setup

This is a monorepo with multiple interdependent packages. Build order matters:

```bash
# 1. Build scratch-editor first
cd scratch-editor
npm install
npm run build

# 2. Build cublocks (main app)
cd ../cublocks
npm install
npm start
```

### After Modifying scratch-editor Packages

```bash
cd scratch-editor
npm run build

cd ../cublocks
npm install  # Re-links updated packages
```

### Running in Development Mode

```bash
npm start
```

### Building for Production

```bash
# Full build with media assets
npm run dist

# Development build (faster, unsigned)
npm run distDev

# Minimal viable product build
npm run mvp
```

### Build Outputs

- **Windows**: `Cublocks-Setup.exe` in `dist/`
- **macOS**: `Cublocks.dmg` in `dist/`
- **Linux**: AppImage, `.deb`, and `.rpm` in `dist/`

### Project File Format

Robotics playground projects are saved as `.cube` files containing JSON-formatted Blockly workspace data. The application automatically:
- Associates `.cube` files with Cublocks
- Opens `.cube` files in the robotics playground when double-clicked
- Navigates to the correct view and loads the project

### Debugging

**Renderer Process**: Open Chromium DevTools (same keyboard shortcut as Chrome)

**Main Process**: Use Visual Studio Code with this configuration:

```jsonc
{
    "name": "Cublocks",
    "type": "node",
    "request": "launch",
    "cwd": "${workspaceFolder}/cublocks",
    "runtimeExecutable": "npm",
    "autoAttachChildProcesses": true,
    "runtimeArgs": ["start", "--"],
    "protocol": "inspector",
    "skipFiles": [
        "${workspaceFolder}/cublocks/node_modules/electron/dist/resources/*.asar/**"
    ],
    "sourceMaps": true,
    "timeout": 30000,
    "outputCapture": "std"
}
```

### Common Issues

1. **Serial port access denied** (Linux):
   ```bash
   sudo usermod -a -G dialout $USER
   # Log out and log back in
   ```

2. **Native module issues**: Run after Electron updates:
   ```bash
   npm run rebuild
   ```

3. **Outdated scratch-editor**: Rebuild after changes:
   ```bash
   cd scratch-editor && npm run build
   cd ../cublocks && npm install
   ```

### Technology Stack

- **Frontend**: React 16.14, Redux 3.7, Electron 25.9.8
- **Blockly**: Custom fork with Python code generator
- **Physical Computing**: SerialPort, esptool-js, MicroPython.js
- **Build**: Webpack 5, electron-builder

## License

AGPL-3.0-only
