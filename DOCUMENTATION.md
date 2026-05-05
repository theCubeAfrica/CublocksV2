# Welcome to CubeBlocks Desktop SourceCode #

This is the Documentation of the Cubeblocks application.

## CubeBlocks-desktop ##

Cublocks-desktop is the main Electron desktop application. It brings together Scratch GUI (games/animations), Cublocks robotics GUI, serial/firmware tools, telemetry, and packaging for Windows/macOS/Linux.

This section is written for new programmers: if you need to change a feature, start with the "Where to change what" tables below.

### High-Level Architecture ###

The app has two process layers:

1. Main process (`src/main/`): Electron windows, IPC handlers, OS integrations, file associations, telemetry, auto-updates.
2. Renderer process (`src/renderer/`): React UI (splash, games editor, robotics editor), route switching, user interactions.

Build output:

- `dist/main/` from `webpack.main.js`
- `dist/renderer/` from `webpack.renderer.js`

### Project Structure (cublocks-desktop) ###

| Path | Purpose |

|---|---|
| `src/main/index.js` | Main app entry: creates windows, handles routes, permissions, file-open behavior, updater flow |
| `src/main/preload.js` | Secure IPC bridge (`contextBridge`) with channel allowlists |
| `src/main/ScratchDesktopTelemetry.js` | Telemetry event adapter for app/project events |
| `src/main/telemetry/TelemetryClient.js` | Event queue, retry/delivery logic, local storage of telemetry packets |
| `src/renderer/index.js` | Renderer entry + route router (`splash`, `app`, `robotics`) |
| `src/renderer/app.jsx` | Games & Animations editor mount (`@scratch/scratch-gui`) |
| `src/renderer/appRobotics.jsx` | Robotics editor mount (`@cublocks/cublocks-gui`) |
| `src/renderer/ScratchDesktopGUIHOC.jsx` | Desktop-specific behavior for games GUI (menus, locale, telemetry hooks) |
| `src/renderer/ScratchDesktopRoboticsGUIHOC.jsx` | Desktop-specific behavior for robotics GUI (flash firmware, link app, telemetry) |
| `src/renderer/style/` | Renderer CSS |
| `src/renderer/firmware/` | Bundled firmware resources included in app builds |
| `scripts/start.js` | Development launcher: compile main, run renderer dev server, start Electron |
| `scripts/fetchMediaLibraryAssets.js` | Fetch Scratch asset library into `static/fetched/` |
| `electron-builder.yaml` | Packaging, update URL, file associations, platform targets |
| `webpack.main.js` | Main-process bundling config |
| `webpack.renderer.js` | Renderer bundling config + static file copying |

### Runtime Navigation & Routes ###

Renderer routes are defined in `src/renderer/index.js`:

- `splash` → splash screen (`splash.jsx`)
- `app` → games/animations editor (`app.jsx`)
- `robotics` → physical computing editor (`appRobotics.jsx`)

Main process sends route changes through IPC (`navigate-to`), and renderer switches components accordingly.

### File Associations & Open-With Behavior ###

`src/main/index.js` maps opened files to routes:

- `.sb3` → `app`
- `.cube` → `robotics`
- `.py`, `.cpp`, `.ino` → `code-editor` launch context

`electron-builder.yaml` registers app file associations for `.sb3` and `.cube` on packaged builds.

### IPC Model (Security-Critical) ###

All renderer-to-main communication must pass through `src/main/preload.js` allowlists:

- `INVOKE_CHANNELS`
- `SEND_CHANNELS`
- `ON_CHANNELS`

If you add a new IPC channel, update both:

1. main process handler/listener in `src/main/index.js` (or related main module)
2. channel allowlist in `src/main/preload.js`

### Where To Change What ###

| If you want to change... | Edit here first |

|---|---|
| Splash/startup behavior | `src/renderer/splash.jsx`, `src/renderer/index.js` |
| Route switching logic | `src/renderer/index.js` and `src/main/index.js` (`navigate-to` usage) |
| Games editor desktop menus/buttons | `src/renderer/ScratchDesktopGUIHOC.jsx` |
| Robotics editor desktop menus/buttons | `src/renderer/ScratchDesktopRoboticsGUIHOC.jsx` |
| Add About/Privacy/Telemetry menu actions | HOC files above + IPC handlers in `src/main/index.js` |
| File open behavior for new extension | `src/main/index.js` (`loadProjectFromPath`) + `electron-builder.yaml` associations |
| Window size/default behavior | `src/main/index.js` (`defaultSize`, BrowserWindow creation) |
| Camera/mic permission flow | `src/main/index.js` (`handlePermissionRequest`, macOS access logic) |
| Auto-update behavior | `src/main/index.js` (`initAutoUpdater`) + `electron-builder.yaml` `publish` |
| Telemetry event names/metadata | `src/main/ScratchDesktopTelemetry.js` |
| Telemetry queue/retries/network checks | `src/main/telemetry/TelemetryClient.js` |
| Static assets included in packaged build | `webpack.renderer.js` CopyWebpackPlugin + `electron-builder.yaml` `extraResources` |
| Renderer bundling/performance issues | `webpack.renderer.js` |
| Main process bundling/node externals | `webpack.main.js` |

### Build & Run Workflow ###

From `cublocks-desktop/`:

```bash
npm install
npm start
```

Useful scripts:

- `npm run compile:main` → bundle main process only
- `npm run compile:renderer` → bundle renderer only
- `npm run compile` → both
- `npm run fetch` → refresh media library assets
- `npm run dist` → production installers (after clean + fetch)
- `npm run distDev` → development packaging flow

### Packaging Notes ###

`electron-builder.yaml` defines:

- app id, product name, and update feed URL
- platform targets: Windows (`appx`, `nsis`), macOS (`dmg`, `mas`), Linux (`AppImage`, `deb`)
- extra resources copied into packaged app (`static`, drivers, firmware)

### Common Change Walkthroughs ###

1.Add a new toolbar/menu action in robotics editor:

- Add UI callback in `src/renderer/ScratchDesktopRoboticsGUIHOC.jsx`
- Send IPC event via `ipcRenderer.send(...)`
- Add IPC channel to `src/main/preload.js` allowlist
- Handle action in `src/main/index.js`

2.Add support for a new project file extension:

- Update extension routing in `src/main/index.js` (`loadProjectFromPath`)
- Add OS association in `electron-builder.yaml`
- Ensure renderer route knows how to load the payload

3.Track a new telemetry event:

- Add method in `src/main/ScratchDesktopTelemetry.js`
- Register IPC listener for event channel
- Trigger event from renderer HOC/component

### New Developer First Steps ###

1. Run `npm start` inside `cublocks-desktop/`.
2. Open DevTools and verify route transitions (`splash` ↔ `app` ↔ `robotics`).
3. Read these files in order:

- `src/main/index.js`
  - `src/main/preload.js`
  - `src/renderer/index.js`
  - `src/renderer/ScratchDesktopGUIHOC.jsx`
  - `src/renderer/ScratchDesktopRoboticsGUIHOC.jsx`

That sequence gives you the full mental model: startup, IPC boundaries, route flow, and feature hooks.

## esptool ##

The EspTool Folder contains a custom micropython-file firmware file to be flashed into a microcontroler found in the firware directory.

The main.js file defines the windows size of the app on launch, and the index.html controlls thde layout and UI of the windows size.

Integrated into the Cubeblocks main app on the physical Computing.

## esptool-js-main ##

The esptool-js-main folder is the TypeScript source code of the esptool-js library (v0.5.7), a JavaScript implementation of Espressif's flashing protocol built on the Web Serial API.

This library is used to communicate with ESP chips from browser or Electron-based interfaces. In this repository, the esptool desktop UI imports it from bundle output (`esptool-js/bundle.js`) to connect, erase, and flash firmware.

Main responsibilities:

- Detect and communicate with ESP chips over serial transport.
- Encode and decode ESP serial packets (SLIP framing).
- Run chip reset sequences before and after flash operations.
- Upload ROM/stub flasher code and write firmware blocks.
- Support multiple targets: ESP32, ESP32-S2, ESP32-S3, ESP32-C2/C3/C5/C6/C61, ESP32-H2, ESP32-P4, and ESP8266.

Important files:

- `src/index.ts`: public exports (`ESPLoader`, `Transport`, reset strategies, flash option types).
- `src/esploader.ts`: core flashing logic (chip detection, command flow, timeouts, compressed writes, read/write operations).
- `src/webserial.ts`: Web Serial transport wrapper (open/read/write/trace, SLIP framing, device info).
- `src/reset.ts`: reset implementations (classic reset, hard reset, USB-JTAG serial reset, custom reset sequence).
- `src/stubFlasher.ts`: loads and decodes stub flasher binaries per chip from JSON payloads.
- `src/targets/`: chip-specific ROM definitions and stub metadata.

## References ##

The References folder is a collection of historical, prototype, and support files used during the development of Cublocks. Nothing in this folder runs in production — it serves as a reference library for developers.

### index(cublocksWeb).html ###

A standalone HTML file that represents the **web version of Cublocks**. It is a self-contained single-page app that loads the Cublocks interface without Electron or a build process. It includes:

- A branded splash/loading screen with animations.
- Font Awesome icons and Comic Neue (Google Fonts) for child-friendly styling.
- This was the foundation before the app was migrated to Electron.

### webserial.html ###

A prototype **ESP32 WebSerial IDE** built as a single HTML page. It allows you to:

- Connect and disconnect to an ESP32 over the browser's Web Serial API.
- Type and run MicroPython code temporarily (sent to the REPL).
- Upload a script permanently to `main.py` on the device.
- Send raw REPL commands via a terminal input.
- Reset and stop the device.

This prototype informed the design of the serial communication features now integrated into the Cublocks Electron app.

### READMEoldscratch.md ###

Developer notes from an earlier version of Cublocks when the Scratch GUI was used as a standalone web build. Key topics covered:

- Node.js / npm version setup on Linux using `nvm`.
- Scratch GUI customization instructions (branding, logo, asset paths).
- `storage.js` edits for redirecting assets to local `./static/assets/` folder.
- Post-build edits to `lib.min.js` (CDN replacement with local paths, renaming Scratch references to MitzBlocks).
- Serving the build locally with `http-server`.
- Building with Electron Forge (links for `deb`, `appx`, `dmg` makers).
- Code signing for Windows Store using OpenSSL to generate a `.pfx` certificate.

### libraryForMicropythonCore/ ###

A collection of MicroPython modules designed to run on the ESP32 microcontroller device. These modules are the on-device counterpart to the code generated by the Cublocks physical computing blocks.

| File | Purpose |

|---|---|
| `boot.py` | Runs once on device startup before `main.py` |
| `main.py` | Main entry point for the user program on the device |
| `brightness_module.py` | Controls LED brightness |
| `motor_module.py` | DC motor control |
| `gamepad_module.py` | Single gamepad input handling |
| `gamepadmult_module.py` | Multi-gamepad input handling |
| `dfplayermini_module.py` | DFPlayer Mini audio module driver |
| `terminal_module.py` | Serial terminal communication |
| `uploader_module.py` | Handles script upload to the device |
| `link_module.py` / `link-module.py` | Device linking/communication utilities |
| `micropython.bin` | MicroPython firmware binary for flashing to the device |
| `main*.py` variants | Example programs combining different modules |

## scratch-blocks-develop ##

The scratch-blocks-develop folder is a custom fork of Scratch Blocks (Blockly for Scratch-style programming). It provides the visual block engine used by the Scratch GUI side of Cublocks.

### Purpose ###

This project is responsible for block rendering, block definitions, toolbox behavior, and drag/drop interactions for Scratch-style coding.

Unlike standard Blockly code-generator workflows, Scratch Blocks is designed to work with the Scratch VM runtime model.

### Key Folders ###

| Folder | Purpose |

|---|---|
| core/ | Rendering engine, block model, events, workspace internals |
| blocks_common/ | Shared block definitions used in both layouts |
| blocks_vertical/ | Standard Scratch block grammar (vertical stacking) |
| blocks_horizontal/ | ScratchJr-style horizontal block grammar |
| msg/ and i18n/ | Localized messages and translation sync scripts |
| media/ | Icons and visual assets used by blocks/workspace |
| shim/ | Browser entry shims |
| tests/ | Unit and integration test assets |

### Build Outputs ###

The repository keeps both compressed and uncompressed artifacts in the root:

- blockly_compressed_vertical.js
- blockly_compressed_horizontal.js
- blockly_uncompressed_vertical.js
- blockly_uncompressed_horizontal.js
- blocks_compressed.js
- blocks_compressed_vertical.js
- blocks_compressed_horizontal.js

These bundles are consumed by Scratch GUI integrations.

### Build Workflow ###

Main scripts from package.json:

- npm run build: runs build.py
- npm test: runs message checks and jsunit tests
- npm run translate: updates js/json translation assets

Useful local scripts in this fork:

- local_vertical_build.sh: compile vertical layout only
- local_horizontal_build.sh: compile horizontal layout only
- local_build.sh: local compressed build variant

The local build scripts auto-detect Closure Compiler and Closure Library, then compile with STRICT dependency mode.

### Upstream Sync ###

pull_from_blockly.sh helps pull from Google Blockly develop and then run cleanup.sh to resolve expected conflicts.

### Integration in Cublocks Monorepo ###

scratch-editor/packages/scratch-gui/package.json links this folder as a local dependency:

- scratch-blocks: file:../../../scratch-blocks-develop

This means:

1. Update code in scratch-blocks-develop.
2. Rebuild scratch-editor packages.
3. Reinstall dependencies in cublocks or cublocks-desktop to pick up the updated local package.

## Scratch-editor ##

Scratch-editor is a **monorepo** containing the core visual programming system used by Cublocks for the Games & Animations IDE. It houses the UI, runtime, rendering engine, and supporting libraries.

This is a complex system, so we've organized this guide by package and use case.

### Repository Structure Overview ###

scratch-editor is organized as a **npm workspaces monorepo** with these packages:

```
scratch-editor/
├── packages/
│   ├── scratch-gui/              [Main React UI - Games & Animations editor]
│   ├── cublocks-gui/             [Cublocks fork of scratch-gui with customizations]
│   ├── cublocks-gui-mobile/      [Cublocks mobile variant]
│   ├── scratch-gui-mobile/       [Scratch's own mobile variant]
│   ├── scratch-vm/               [Runtime engine that executes blocks]
│   ├── scratch-render/           [WebGL renderer for sprites and stage]
│   ├── scratch-svg-renderer/     [SVG rendering support]
│   ├── scratch-storage/          [Asset storage (sounds, costumes, projects)]
│   └── scratch-l10n/             [Localization/translation infrastructure]
├── scripts/                       [Monorepo build and maintenance scripts]
└── assets/                        [Shared media files]
```

### Key Packages Explained ###

#### 1. scratch-gui (and cublocks-gui) - The Main Editor UI ###

**Location**: `packages/scratch-gui/` (and `packages/cublocks-gui/` for Cublocks variant)

**Purpose**: React-based visual editor UI. This is where the user sees the editor, blocks, menus, and project interface.

**Architecture**:

- React 16.14 components organized in two folders:
  - `src/components/`: Reusable UI components (buttons, modals, panels, blocks renderers)
  - `src/containers/`: Smart components that connect to Redux and handle logic

**Key directories inside src**:

| Directory | Purpose | Important files |

|---|---|---|
| `components/` | Presentational React components (UI building blocks) | stage/, blocks/, menu-bar/, toolbox/, etc. |
| `containers/` | Container components (Redux-connected smart components) | gui.jsx, blocks.jsx, stage.jsx, menu-bar-hoc.jsx |
| `css/` | Global stylesheets and SCSS | index.scss, stage.scss, editor.scss |
| `reducers/` | Redux reducers for state management | blocks.js, targets.js, editor.js, etc. |
| `lib/` | Utility functions and helpers | storage.js, libraries/, blocks/, etc. |
| `playground/` | Development/test page | render-gui.jsx (entry point during dev) |
| `assets/` | Icons, images, media | |

**Redux State Structure**:
The editor state is managed by Redux with these key slices:

- `blocks` - Block definitions and toolbox layout
- `targets` - Sprites and stage (selected target, properties)
- `stage` - Stage dimensions, backdrop
- `editor` - UI state (panel sizes, selected tab, cursor mode)
- `vm` - Reference to the Scratch VM instance

**Where to change common things**:

| If you want to... | Go to... |

|---|---|
| **Add a menu item** | `src/components/menu-bar/menu-bar.jsx` and `src/containers/menu-bar-hoc.jsx` |
| **Change toolbox blocks** | `src/lib/libraries/blocks.js` and `src/reducers/blocks.js` |
| **Modify stage appearance** | `src/components/stage/stage.jsx` and `src/css/stage.scss` |
| **Add a new top-level UI panel** | `src/components/` (new folder) and `src/containers/gui.jsx` (connect it) |
| **Change sprite selector** | `src/components/sprite-selector/` and related containers |
| **Add keyboard shortcuts** | `src/containers/gui.jsx` (keyboard listener) |
| **Localize text** | Strings go in components as `<FormattedMessage>` (see `index.ts` for i18n) |

**cublocks-gui variant**:

- Located at `packages/cublocks-gui/`
- Customizations include:
  - Ace Editor integration for Python code view
  - Additional blocks for microcontroller
  - Removed Scratch-specific features (cloud, studios, etc.)
- Most changes should go in scratch-gui; cublocks-gui just extends it

#### 2. scratch-vm - The Runtime Engine ###

**Location**: `packages/scratch-vm/`

**Purpose**: Executes block scripts, manages sprites, handles events, interprets the block graph as a program.

**You don't implement business logic here.** The VM is the Scratch Foundation's core runtime. Cublocks inherits it as-is.

**Key structure**:

| Directory | Purpose |

|---|---|
| `src/engine/` | Main execution loop, thread management |
| `src/blocks/` | Built-in block implementations |
| `src/sprites/` | Sprite and target management |
| `src/extensions/` | Extension system (custom block loading) |
| `src/io/` | Input/output (keyboard, mouse, sound playback) |
| `src/serialization/` | SB3 file format handling |

**Where to change things**:

| If you want to... | Go to... |

|---|---|
| **Add a built-in block** | `src/blocks/` (e.g., `scratch3_looks.js` for look blocks) |
| **Modify sprite behavior** | `src/sprites/Sprite.js` |
| **Change event handling** | `src/engine/Runtime.js` |
| **Add a new extension hook** | `src/extensions/Extension.js` |

#### 3. scratch-render - The WebGL Renderer ###

**Location**: `packages/scratch-render/`

**Purpose**: Renders sprites and stage using WebGL shaders. Optimized for performance.

**Key structure**:

| File | Purpose |

|---|---|
| `RenderWebGL.js` | Main renderer interface |
| `Drawable.js` | Drawable object (sprite surface) |
| `Skin.js` | Base class for renderable surfaces (costumes, text, pen) |
| `BitmapSkin.js` | Raster costume rendering |
| `SVGSkin.js` | Vector costume rendering |
| `PenSkin.js` | Pen layer drawing |
| `shaders/` | GLSL fragment and vertex shaders |

**You'll rarely need to edit this.** It's part of Scratch Foundation infrastructure.

#### 4. scratch-storage - Asset Management ###

**Location**: `packages/scratch-storage/`

**Purpose**: Loads and saves project files, costumes, sounds, sprites.

**Key components**:

| Class | Purpose |

|---|---|
| `ScratchStorage` | Main entry point, router for asset requests |
| `FetchTool` | Loads assets from URLs (Scratch CDN, local) |
| `Helper` / `WebHelper` | Abstract interface for custom storage backends |
| `Asset.ts` | Asset object (has ID, format, data) |

**Where to change things**:

| If you want to... | Go to... |

|---|---|
| **Change where assets load from** | `src/builtins/` (built-in library definitions) or create a custom `Helper` |
| **Add a custom backend** | Extend `Helper.ts` with your storage logic |
| **Change project file format** | Coordinate with scratch-vm's serialization |

#### 5. scratch-render + scratch-svg-renderer - Rendering Support ###

Support libraries for rendering. Rarely need changes.

#### 6. scratch-l10n - Localization ###

**Location**: `packages/scratch-l10n/`

**Purpose**: Manages translations (en, de, fr, sw, etc.).

**Key patterns**:

| Pattern | Use case |

|---|---|
| `<FormattedMessage id="gui.menuBar.file" defaultMessage="File" />` | In React components - i18n text |
| `Locale.loadLocale('en')` | Load translation strings at startup |

**Where to change things**:

| If you want to... | Go to... |

|---|---|
| **Add text that can be translated** | Use `<FormattedMessage id="..." defaultMessage="..." />` in components |
| **Import a new language** | Add translation JSON file and register in scratch-l10n |

#### 7. Build Workflow ####

**Initial Setup**:

```bash
cd scratch-editor
npm install                # Install all package dependencies
npm run build              # Build all packages in workspaces
```

**After Making Changes**:

1. Edit code in one or more packages (e.g., `packages/cublocks-gui/src/components/...`)
2. Rebuild the scratch-editor monorepo:

   ```bash
   npm run build             # Rebuilds all packages
   ```

**Workspace scripts** (run from monorepo root):

- `npm run build` - Build all packages (production)
- `npm run clean` - Clean all build outputs
- `npm test` - Run tests in all packages
- `npm run build-monorepo` - Advanced: rebuild git history and merge repos

### Redux State Flow (for UI changes) ###

Understanding Redux is key to modifying the UI:

```
User Action (click)
    ↓
Component event handler (e.g., onClick)
    ↓
Dispatch Redux Action (e.g., dispatch(setSelectedTarget(spriteID)))
    ↓
Reducer updates state
    ↓
Connected component re-renders via mapStateToProps
    ↓
New UI shown
```

**Example**: Adding a "Clear Stage" button:

1. **Component** (`menu-bar.jsx`): Add `<button onClick={() => onClearStage()}>Clear</button>`
2. **Container** (`menu-bar-hoc.jsx`): Connect the action and map it to props
3. **Action** (create or find in `reducers/`): `export const clearStage = () => ({ type: 'CLEAR_STAGE' })`
4. **Reducer** (`editor.js` or new): Handle the action and update state
5. The reducer dispatches a VM action if needed (e.g., `vm.stopAll()`)

### Common Development Tasks ###

#### Q: I want to add a new block to the Games & Animations editor. Where do I start? ####

**Answer**:

1. Define the block shape in `packages/scratch-gui/src/lib/libraries/blocks.js` (toolbox entry)
2. Implement block execution in `packages/scratch-vm/src/blocks/` (new or existing file like `scratch3_looks.js`)
3. Rebuild: `npm run build`
4. Test in Cublocks Electron app

#### Q: How do I add a menu item to the top menu bar? ####

**Answer**:

1. Open `packages/scratch-gui/src/components/menu-bar/menu-bar.jsx`
2. Add JSX for the menu item (or use the existing menus for simple links)
3. In `packages/scratch-gui/src/containers/menu-bar-hoc.jsx`, wire up the action handler
4. Add corresponding Redux action if state changes are needed
5. Rebuild: `npm run build`

#### Q: How do I change the appearance of the stage area? ####

**Answer**:

1. UI layout: `packages/scratch-gui/src/components/stage/stage.jsx` (and related components like `stage-wrapper.jsx`)
2. Styling: `packages/scratch-gui/src/css/stage.scss`
3. Rendering: `packages/scratch-render/` (only if you need low-level WebGL changes)
4. Rebuild: `npm run build`

#### Q: The blocks aren't loading. What do I check? ####

**Answer**:

1. Verify blocks are defined in `packages/scratch-gui/src/lib/libraries/blocks.js`
2. Check that the VM has implementations for those blocks
3. Check Redux state in browser DevTools: `state.blocksUI` should have the block metadata
4. Check browser console for errors
5. Verify scratch-blocks-develop is rebuilt and linked properly

### Debugging Tips ###

**Redux DevTools**:

- Install "Redux DevTools" browser extension
- Open DevTools and go to "Redux" tab
- You can inspect state, replay actions, time-travel debug

**React DevTools**:

- Install "React Developer Tools" browser extension
- Inspect component tree, props, hooks

**Console Logging**:

- Add `console.log()` in components and actions
- Use Redux middleware to log actions: `npm install redux-logger` and add to store

**Webpack Dev Server**:

- When developing scratch-gui in isolation:

  ```bash
  cd packages/scratch-gui
  npm start          # Starts dev server on http://localhost:8601
  ```

### File Size & Performance ###

The monorepo is large. Build times may take 30 seconds to 2+ minutes depending on hardware.

To speed up development:

- Edit only scratch-gui, not scratch-vm or scratch-render (most of the time)
- Use `npm start` in individual packages for faster iteration
- Commit frequently; git history is large

## telemetry-server ##

The telemetry-server is a server that collects and visualises anonymous usage data sent by the Cublocks desktop app. It runs as a separate backend service, not inside Electron.

### Purpose ###

Allows the Cublocks team to understand how the app is used in schools and at home without collecting any personally identifiable information. Each Cublocks installation has a random `clientID` (UUID) and sends events to this server.

### Files ###

| File | Purpose |

|---|---|
| `server.js` | Main Express server — API endpoint, dashboard routes, analytics logic |
| `server copy.js` | Previous version kept for reference |
| `telemetry-events.jsonl` | Append-only log of all received events (one JSON object per line) |
| `views/dashboard.ejs` | EJS template for the password-protected web dashboard |
| `public/chart.min.js` | Bundled Chart.js used by the dashboard for graphs |

### Event Format ###

Each event is a JSON object appended as a new line in `telemetry-events.jsonl`:

```json
{
  "clientID": "uuid-of-device",
  "id": "uuid-of-event",
  "name": "app::open",
  "platform": "win32 10.0.26100, Electron 25.9.8, Store=false",
  "timestamp": 1767077361448,
  "userTimezone": -180,
  "version": "0.0.1",
  "projectName": "Cublocks Project",
  "language": "en",
  "metadata": {
    "spriteCount": 2,
    "blocksCount": 0,
    "costumesCount": 4,
    "scriptCount": 0,
    "soundsCount": 2,
    "variablesCount": 1,
    "listsCount": 0
  }
}
```

### Tracked Events ###

| Event name | Triggered when |

|---|---|
| `app::open` | App is launched |
| `app::close` | App is closed |
| `project::create` | A new project is created |
| `project::load` | A project is loaded |
| `project::save` | A project is saved |
| `project::upload` | A project is uploaded to a device |

### Dashboard ###

The dashboard is available at `http://localhost:3000` and is protected by HTTP Basic Auth (username: `admin`). It shows:

- Total unique users, app opens/closes, and project loads.
- Users active in the last 7 days.
- Daily active users chart (last 30 days) using Chart.js.
- Top 10 most-fired events.
- Average session duration and total sessions.
- Top platforms and app versions by unique user count.
- User retention rates at day 1, day 7, and day 30.
- Weekly cohort retention table.
- User funnel: open → load → save → upload.

### Security Note ###

The default dashboard password in `server.js` (`cublocks2025`) must be changed before deploying to a public server.
