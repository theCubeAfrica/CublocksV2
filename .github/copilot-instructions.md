# Cublocks V2 - AI Coding Agent Instructions

## Project Overview

**Cublocks V2** is a visual programming IDE for children aged 3+ that combines Scratch-based game/animation development with physical computing (MicroPython for ESP32/microcontrollers). It's built as an Electron desktop application integrating multiple complex subsystems.

## Architecture: Multi-Project Monorepo

This is a **tightly-coupled monorepo** with 5 major components that build on each other:

### Project Structure & Dependencies

```
CublocksV2/
├── blockly-develop/          # Google Blockly core library (custom fork)
├── scratch-blocks-develop/   # Scratch-specific Blockly blocks (horizontal/vertical)
├── scratch-editor/           # Scratch GUI monorepo (5 packages)
│   └── packages/
│       ├── scratch-gui       # Main Scratch UI
│       ├── scratch-vm        # Scratch runtime/VM
│       ├── scratch-render    # WebGL rendering
│       ├── scratch-svg-renderer
│       └── scratch-l10n      # Localization
├── cublocks/                 # Main Electron app (ACTIVE DEVELOPMENT)
└── cublocks-desktop/         # Alternative Electron app (similar structure)
```

### Dependency Chain

1. **blockly-develop** → Built first, consumed as `file:../blockly-develop` dependency
2. **scratch-blocks-develop** → Custom Scratch blocks, consumed by scratch-gui
3. **scratch-editor packages** → Monorepo built as unit, consumed by cublocks
4. **cublocks/cublocks-desktop** → Final Electron apps consuming all above

## Critical Build Workflow

### Initial Setup (After Clone)
```bash
# 1. Build scratch-editor first
cd scratch-editor
npm install
npm run build   # Builds all 5 packages in workspaces

# 2. Build cublocks (main app)
cd ../cublocks
npm install     # Links to ../scratch-editor/packages/* via file: dependencies
npm start       # Starts Electron app
```

### After Modifying scratch-editor Packages
```bash
# Rebuild scratch-editor
cd scratch-editor
npm run build

# Reinstall in cublocks to pick up changes
cd ../cublocks
npm install     # Re-links updated packages
```

### Building Blockly for Cublocks
```bash
cd blockly-develop
npm ci                # First-time setup
npm run package       # Creates dist/ for consumption
```

## Technology Stack

- **Frontend**: React 16.14, Redux 3.7, Electron 25.9.8, Webpack 5
- **Blockly**: Custom fork with Python code generator
- **Physical Computing**: SerialPort (Node.js), esptool-js, MicroPython.js
- **Languages**: JavaScript/JSX (no TypeScript in app, except types in scratch-editor)
- **Build**: Webpack with custom configs, electron-builder

## Key Integration Points

### 1. Blockly to MicroPython Code Generation

**Location**: `cublocks/src/renderer/generators/python.js`

- Custom block generators use `Blockly.Python` API
- Blocks defined in `cublocks/src/renderer/blocks/`
- Pattern for custom blocks:
  ```javascript
  forBlock["custom_led_on"] = function(block, gen) {
    gen.imports_["machine"] = "from machine import Pin";
    const pin = block.getFieldValue("PIN");
    return `Pin(${pin}, Pin.OUT).on()\n`;
  };
  ```

**Key Properties**:
- `imports_` - MicroPython module imports (deduplicated)
- `definitions_` - Global initializations
- `functionNames_` - Function definitions
- `provideFunction_()` - Helper for reusable functions

### 2. Electron IPC for Serial Communication

**Main Process**: `cublocks/src/main/backend/`
- `micropython.js` - MicroPythonBoard class (pyboard.py port)
- `ipc.js` - IPC handlers for serial operations

**Renderer Process**: `cublocks/src/renderer/hooks/`
- `useSerialActions.js` - React hook for serial operations
- `useConnectionStatus.js` - Progress tracking

**Pattern**:
```javascript
// Renderer
const result = await ipcRenderer.invoke('serial_connect', portPath);

// Main (ipc.js)
ipcMain.handle('serial_connect', async (event, portPath) => {
  await board.open(portPath);
  return { success: true };
});
```

### 3. Webpack Configuration Quirks

**Critical**: Blockly's `jsdom` dependency breaks Electron renderer. Must use:
```javascript
// webpack.renderer.js
resolve: {
  alias: {
    "blockly/core-node.js": false,  // Disable Node-only Blockly file
  },
  fallback: {
    jsdom: false,  // Prevent jsdom bundling
  }
}
```

### 4. Scratch Editor Integration

**Consumption**: Cublocks imports Scratch GUI as React component:
```javascript
import GUI from '@scratch/scratch-gui';
// Rendered in cublocks/src/renderer/app.jsx
```

**Key Files**:
- `scratch-editor/packages/scratch-gui/src/index.js` - Main export
- `scratch-blocks-develop/` - Block definitions (horizontal/vertical modes)
- Scratch VM executes block programs, Scratch Render handles sprites

### 5. Navigation & Routing System

**Architecture**: IPC-based Single Page Application (SPA) with aggressive component mounting

**Router Implementation** (`cublocks/src/renderer/index.js`):
- **Strategy**: Only mount the current active route component
- **Performance**: Reduces GPU usage from 92% to 15-20% on school computers
- **Trade-off**: Components unmount when navigating away (state resets)
- **Rendering**: Uses `display: none/block` for instant switching (no transitions)

**Pattern**:
```javascript
// Main router manages mountedRoutes Set
const [currentRoute, setCurrentRoute] = useState('splash');
const [mountedRoutes, setMountedRoutes] = useState(new Set(['splash']));

// Navigate handler (aggressive unmounting)
ipcRenderer.on('navigate-to', (event, newRoute) => {
  setMountedRoutes(new Set([newRoute])); // Only mount new route
  setCurrentRoute(newRoute);
});

// Component rendering
{mountedRoutes.has('app') && (
  <div style={{ display: currentRoute === 'app' ? 'block' : 'none' }}>
    <GUI />
  </div>
)}
```

**Navigation Utility** (`cublocks/src/renderer/utils/navigation.js`):
- Centralized navigation with retry logic and error recovery
- Navigation history for back button support
- Consistent API across all components

**IPC Handlers** (main process):
- `go-to` - Navigate to route (with retry logic and history tracking)
- `go-back` - Navigate to previous route in history
- `navigate-to` - Event sent to renderer to switch routes
- `route-changed` - Event from renderer confirming route change
- `open-splash-window` - Return to main splash screen
- `clear-navigation-history` - Reset navigation stack

**Components**:
- `BackButton.jsx` - Reusable navigation button with fallback to splash
- Routes: `splash`, `app` (Games & Animations/Scratch), `robotics` (Physical Computing/Blockly)
- Navigation survives window resize and state changes

**Performance Optimizations**:
- Single route mounted at a time (prevents multiple WebGL contexts)
- No CSS transitions (instant switching)
- Memory safety with `isMountedRef` to prevent updates after unmount
- Hardware acceleration only on active view (`transform: translateZ(0)`)

## Project-Specific Conventions

### File Patterns
- **Multiple copies**: Many files have `*-copy.js` or `* copy.js` variants (legacy/WIP)
- **Route-based React**: `cublocks/src/renderer/` uses URL routes (`?route=app|robotics|usb`)
- **Backend separation**: Main process code strictly in `src/main/backend/`

### Naming
- Custom Blockly blocks prefixed with `custom_` (e.g., `custom_led_on`)
- IPC channels prefixed with namespace: `serial_*`, `micropython_*`

### Code Generation
- All Python generators return **strings with newlines** (`\n`)
- Use `gen.valueToCode()` with precedence (e.g., `ORDER_ATOMIC`)
- Imports managed globally via `gen.imports_` object

## Common Tasks

### Adding a New MicroPython Block

1. **Define block** in `cublocks/src/renderer/blocks/micropython.js`:
   ```javascript
   Blockly.Blocks['mp_delay'] = {
     init: function() {
       this.appendValueInput('MS').appendField('delay');
       this.setPreviousStatement(true, null);
       this.setNextStatement(true, null);
     }
   };
   ```

2. **Add generator** in `cublocks/src/renderer/generators/python.js`:
   ```javascript
   forBlock['mp_delay'] = function(block, gen) {
     gen.imports_['utime'] = 'import utime';
     const ms = gen.valueToCode(block, 'MS', gen.ORDER_ATOMIC) || '1000';
     return `utime.sleep_ms(${ms})\n`;
   };
   ```

3. **Register in toolbox** (`cublocks/src/renderer/toolbox/toolbox.js`)

### Running/Building

**Development**:
```bash
npm start  # In cublocks/ or cublocks-desktop/
```

**Production Build**:
```bash
npm run dist      # Full build with assets
npm run distDev   # Dev build (faster, unsigned)
```

**Scripts (cublocks/package.json)**:
- `compile:renderer` - Webpack renderer process
- `compile:main` - Webpack main process
- `fetch` - Download Scratch media libraries
- `rebuild` - Rebuild native modules (serialport)

### Debugging

**Renderer**: Open DevTools in Electron (Chromium console)

**Main Process**: Use Node debugger or VS Code:
```json
{
  "type": "node",
  "request": "launch",
  "runtimeExecutable": "npm",
  "runtimeArgs": ["start", "--"],
  "cwd": "${workspaceFolder}/cublocks"
}
```

## External Dependencies

- **SerialPort** - Native Node addon for USB/serial (requires rebuild after Electron updates)
- **esptool-js** - ESP32 firmware flashing
- **MicroPython.js** - REPL communication (Arduino fork v1.5.2)
- **Ace Editor** - Code editor for Python view
- **xterm** - Terminal emulator for MicroPython REPL

## Common Pitfalls

1. **Forgetting to rebuild scratch-editor** after changes → Outdated code in cublocks
2. **Native module issues** → Run `npm run rebuild` after Electron updates
3. **Blockly jsdom errors** → Check webpack resolve aliases
4. **IPC handler not found** → Ensure main process loaded (`src/main/backend/ipc.js`)
5. **Serial port access denied** → Close other serial monitors/Arduino IDE
6. **Blocks clipped during drag** → Ensure `overflow: visible` on all Blockly containers
   - `src/renderer/style/robotics.css` - `.robotics-root` container
   - `src/renderer/robotics.jsx` - Main and workspace containers
   - `src/renderer/components/BlocklyEditor.jsx` - Editor wrapper
7. **High GPU usage (>50%)** → Check that only current route is mounted in `src/renderer/index.js`

## File Locations Quick Reference

- **SPA Router**: `cublocks/src/renderer/index.js` (main routing logic, component mounting)
- **Blockly blocks**: `cublocks/src/renderer/blocks/`
- **Python generators**: `cublocks/src/renderer/generators/python.js`
- **IPC handlers**: `cublocks/src/main/backend/ipc.js`
- **MicroPython interface**: `cublocks/src/main/backend/micropython.js`
- **Main React app**: `cublocks/src/renderer/app.jsx` (Scratch GUI/Games)
- **Robotics app**: `cublocks/src/renderer/robotics.jsx` (Blockly workspace)
- **Navigation utility**: `cublocks/src/renderer/utils/navigation.js`
- **Routing IPC**: `cublocks/src/main/index.js` (IPC handlers for go-to, go-back, navigate-to)
- **Blockly editor**: `cublocks/src/renderer/components/BlocklyEditor.jsx`
- **Robotics CSS**: `cublocks/src/renderer/style/robotics.css`
- **Webpack configs**: `cublocks/webpack.{main,renderer,makeConfig}.js`
- **Scratch blocks**: `scratch-blocks-develop/blocks_vertical/` or `blocks_horizontal/`

## Testing

Currently minimal automated tests. Manual testing focuses on:
- Block drag-and-drop in Scratch editor
- Code generation accuracy (Python output)
- Serial communication with ESP32/microcontrollers
- Electron packaging for Windows/macOS/Linux
