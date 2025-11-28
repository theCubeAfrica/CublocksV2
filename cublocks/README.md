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

## Recent Development Work

### Internationalization (i18n) System - Robotics Playground

**Overview**: Implemented comprehensive multi-language support for the Robotics playground, enabling the application to serve users in 9 languages with complete UI translation coverage.

**Features Implemented**:

1. **Translation Architecture**:
   - Centralized translation dictionary in `src/renderer/i18n/roboticsTranslations.js` (694 lines)
   - 61 unique translation keys covering all UI elements
   - 8 complete language translations (Spanish, French, German, Japanese, Chinese, Portuguese, Arabic, Russian)
   - Helper function `t(key, locale)` for runtime translation lookup

2. **Supported Languages**:
   - English (en) - Primary language
   - Spanish (es) - Español
   - French (fr) - Français
   - German (de) - Deutsch
   - Japanese (ja) - 日本語
   - Chinese Simplified (zh-cn) - 简体中文
   - Portuguese (pt) - Português
   - Arabic (ar) - العربية
   - Russian (ru) - Русский

3. **Translation Coverage**:
   - **Blockly Toolbox Categories**: Controls, Variables, Logic, Math, Text, Functions, Timing, Digital, Analog, Advanced, MicroPython
   - **Control Buttons**: Connect/Disconnect, Upload, Run/Stop, Reset, Save/Load, Tutorials, Debug
   - **Status Messages**: Connecting, Running, Stopping, Uploading, Resetting, etc.
   - **Editor Features**: Code generation, terminal, file operations
   - **Block Labels**: All custom MicroPython blocks with translated tooltips

4. **Language Selection UI**:
   - Settings dropdown in robotics playground (`src/renderer/components/buttons/Settings.jsx`)
   - Real-time language switching without restart
   - Settings persist across sessions
   - Only supported languages shown in dropdown (reduced from 80+ Scratch GUI languages to 9)

5. **IPC Event System**:
   - Main process broadcasts `locale-changed` event to all renderer windows
   - Components listen and update reactively using React hooks
   - Fixed event handlers in `Controls.jsx`, `FileDropdown.jsx`, `SerialControls.jsx` to properly receive locale parameter

6. **Documentation**:
   - Comprehensive guide in `ROBOTICS_TRANSLATIONS.md`
   - Architecture explanation, usage instructions, adding new languages
   - Translation guidelines for maintaining quality

**Technical Implementation**:
- IPC-based locale management between main and renderer processes
- React `useState` and `useEffect` for component-level locale tracking
- Toolbox regeneration on language change with translated category names
- All translations manually created for technical accuracy

**Testing & Validation**:
- Verified all 9 languages render correctly in UI
- Tested toolbox category translations
- Confirmed button labels and status messages translate properly
- Language switching works seamlessly in real-time

**Lessons Learned**:
- Attempted automatic translation using LibreTranslate (offline Python-based translator)
- Auto-translation produced unreliable results for technical UI terminology
- Manual translations provide superior quality and context-appropriate terminology
- Backup system critical when modifying translation files

**Current Status**: ✅ Fully operational with 9 languages, all UI elements translating correctly.

## License

AGPL-3.0-only
