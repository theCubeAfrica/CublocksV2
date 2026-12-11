# CublocksV2

## IDE for both Games & Animations Development as well as physical computing from 3+Age

## Quick Start: Run the Editor and the App

### 1. Requirements

- **Node.js 20** (the version in `scratch-editor/.nvmrc`). Node 22 usually works too; if you get build errors such as `gyp ERR!` or `ERR_OSSL_EVP_UNSUPPORTED`, switch to Node 20.
- **Git**

Check your Node version:

```bash
node -v
```

To install and use Node 20 with nvm:

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
source ~/.bashrc
nvm install 20
nvm use 20
```

### 2. Get the code

```bash
git clone https://github.com/theCubeAfrica/CublocksV2.git
cd CublocksV2
git checkout cublocksDesktop
```

### 3. Set up the block library (`scratch-blocks-develop`), first time only

The editor uses the block library in `scratch-blocks-develop`. It needs its own small install, plus three compiled files that git does not track (they are in `.gitignore`):

- `blockly_compressed_vertical.js`
- `blocks_compressed.js`
- `blocks_compressed_vertical.js`

```bash
cd ~/CublocksV2/scratch-blocks-develop
npm install --omit=dev --ignore-scripts
ls *compressed*.js
```

If `ls` does not list the three files, get them from a teammate (or the shared "scratch-blocks compiled files.zip") and put them in `scratch-blocks-develop/`. To rebuild them yourself you need Python and Java: run `python build.py` in this folder. `--ignore-scripts` stops `npm install` from trying that build.

### 4. Build the editor (`scratch-editor`)

Close Chrome, Firefox and VS Code first: the build needs a lot of memory, and running out makes Linux close programs.

**First time** (builds every package in the right order):

```bash
cd ~/CublocksV2/scratch-editor
npm install
for p in scratch-svg-renderer scratch-render scratch-storage scratch-l10n scratch-vm scratch-gui cublocks-gui; do
  echo "=== Building $p" && NODE_OPTIONS="--max-old-space-size=2048" npm run build -w packages/$p || break
done
```

**After a change**, rebuild only the package you changed:

```bash
cd ~/CublocksV2/scratch-editor
NODE_OPTIONS="--max-old-space-size=2048" npm run build -w packages/scratch-gui    # Games & Animations
NODE_OPTIONS="--max-old-space-size=2048" npm run build -w packages/cublocks-gui   # Robotics
```

- Size warnings ("asset size limit") are normal. Only `ERROR` lines matter.
- Do not use plain `npm run build` in `scratch-editor`: it builds `scratch-gui` before `scratch-l10n`, which fails on a fresh clone.
- Keep the memory limit at 2048: the build starts many processes and each one gets this limit.
- If the computer still runs out of memory, add swap:
  ```bash
  sudo fallocate -l 8G /swapfile_extra && sudo chmod 600 /swapfile_extra
  sudo mkswap /swapfile_extra && sudo swapon /swapfile_extra
  echo '/swapfile_extra none swap sw 0 0' | sudo tee -a /etc/fstab
  ```

### 5. Deploy Games & Animations online

Copy the contents of `scratch-editor/packages/scratch-gui/build` to the `/GamesAnimations/` folder on the server.

### 6. Run the desktop app (`cublocks-desktop`)

```bash
cd ~/CublocksV2/cublocks-desktop
npm install
npm start
```

- The Cublocks window opens after a minute or two. Keep the terminal open; press **Ctrl+C** to stop the app.
- After every rebuild of `scratch-editor`, run `npm install` here again so the app picks up the new build.

### 7. Run the telemetry server (optional)

```bash
cd ~/CublocksV2/telemetry-server
npm install
DASHBOARD_USER=admin DASHBOARD_PASS='choose-a-strong-password' npm start
```

- Dashboard: `http://localhost:3000/dashboard`
- Without `DASHBOARD_PASS` the dashboard and CSV export stay disabled. The password is no longer stored in the code.

---

## Recent Changes (November 27, 2025)

### PowerShell-Style Terminal Implementation
**Branch**: `physicalComputing-Feature`  
**Commit**: `754950e`

#### Terminal UI Improvements
1. **Changed Prompt**: Replaced `>>>` with `$` for cleaner PowerShell-style interface
2. **Visual Theme**: Applied PowerShell blue background (`#012456`) with light text (`#F0F0F0`)
3. **Fonts**: Using Cascadia Code/Consolas monospace fonts
4. **Header/Status Bars**: Dark blue theme (`#1E3A5F`) with clean borders

#### Terminal Features Added
- **Command History Navigation**: ↑↓ arrows to cycle through previous commands
- **Multi-line Input Support**: Lines ending with `:` or `\` enter multi-line mode with `... ` prompt
- **Keyboard Shortcuts**:
  - `Ctrl+Shift+C`: Copy selected text
  - `Ctrl+Shift+V`: Paste from clipboard
  - `Ctrl+L`: Clear screen
  - `Ctrl+A`: Jump to beginning of line
  - `Ctrl+E`: Jump to end of line
  - `Ctrl+K`: Kill to end of line
  - `Ctrl+U`: Kill to beginning of line
  - `Ctrl+C`: Interrupt/cancel multi-line
  - `Ctrl+D`: Soft reset

#### Terminal Protection Features
- **Prompt Protection**: Backspace/Delete keys cannot remove the `$` prompt
- **Cursor Boundaries**: Arrow left key stops at prompt, cannot move before it
- **Auto-restore**: Prompt automatically restored if accidentally deleted

#### Output Filtering (Clean Display)
Aggressive filtering removes all MicroPython REPL control sequences:
- Removes all `>>>`, `>>`, `>` prompts
- Filters MicroPython version banners (`MicroPython v1.26.0...`)
- Removes "Type help() for more information" messages
- Strips "OK" responses and raw REPL control messages
- Filters date fragments (`2025-08-06`, `on`, `0-`)
- Removes ESP32 module information
- Cleans up excessive whitespace and newlines
- Skips banner fragments (`ore information`, `ion.`, etc.)

Result: Terminal shows only actual command output like Windows Terminal/PowerShell.

#### Connection State Management
- **Clear on Connect**: Terminal clears and shows "Connected to /dev/ttyUSB0"
- **Clear on Disconnect**: Shows "Disconnected" message
- **Status Display**: Green indicator (●) with port path in header
- **Props Threading**: Connection state flows from Controls → robotics.jsx → PythonEditor → ReplTerminal

#### Files Modified
- `cublocks/src/renderer/components/ReplTerminal.jsx` - Complete terminal rewrite with all features
- `cublocks/src/renderer/components/PythonEditor.jsx` - Props threading for connection state
- `cublocks/src/renderer/robotics.jsx` - Connection state management
- `cublocks/src/renderer/components/Controls.jsx` - Port and connection tracking
- `cublocks/src/main/index.js` - Clipboard permission handling
- `cublocks/src/renderer/hooks/useSerialActions.js` - Serial connection hooks
- `cublocks/src/renderer/index.js` - Navigation routing
- `cublocks/src/renderer/components/TabNavigation.jsx` - UI updates
- `cublocks/src/renderer/components/buttons/About.jsx` - Minor updates
- `cublocks/TERMINAL_INTEGRATION_CHANGELOG.md` - Detailed changelog (created)
- `cublocks/src/renderer/components/XtermTerminal.jsx` - Alternative terminal component (created)

#### Technical Implementation
- **State Management**: Uses React hooks (useState, useEffect, useRef)
- **IPC Communication**: Listens to `serial_data` events from main process
- **Regex Filtering**: Multi-stage filtering pipeline for clean output
- **Auto-scroll**: Terminal automatically scrolls to bottom on new output
- **History Storage**: Command history stored in array with index tracking

---

## inital project setting up after cloning

- See **Quick Start** at the top of this file.
- navigate to `scratch-editor` and run `npm install` then `npm run build`
- navigate to `cublocks-desktop` and run `npm install` then `npm start`

## updating features and rebuiling

- every time when the changes happen to any package in scratch-editor , the scratch-editor should be re build by running 'npm run build' comand, then in the cublocks folder, the following command should be done to reflect the changes'npm install'

# build blockly-develop library to be used in cublocks

cd C:\Users\frank\Downloads\TheCUBEAfrica\CublocksV2\blockly-develop

## Install (only once)

npm ci

## Build the npm-ready package

npm run package

## powershell command(paset all at once,powershell run as admin)

Remove-Item -Recurse -Force C:\GTK -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Path C:\GTK | Out-Null
Invoke-WebRequest https://download.gnome.org/binaries/win64/gtk+/2.22/gtk+-bundle_2.22.1-20101229_win64.zip -OutFile "$env:TEMP\gtk.zip"
Expand-Archive "$env:TEMP\gtk.zip" -DestinationPath C:\GTK -Force

#!/bin/bash

# Locally build and compress the core Blockly files into a single JavaScript

# file.

#

# Copyright 2018 Google Inc.

# https://developers.google.com/blockly/

#

# Licensed under the Apache License, Version 2.0 (the "License");

# you may not use this file except in compliance with the License.

# You may obtain a copy of the License at

#

# http://www.apache.org/licenses/LICENSE-2.0

#

# Unless required by applicable law or agreed to in writing, software

# distributed under the License is distributed on an "AS IS" BASIS,

# WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.

# See the License for the specific language governing permissions and

# limitations under the License.

#

# Usage: ./local_build.sh

#

# Generates: local_blockly_compressed_vertical.js

# ----------------------------------------------------------------------

# 1. Find the Closure Compiler

# ----------------------------------------------------------------------

if [ -f "$(npm root)/google-closure-compiler/compiler.jar" ]; then
COMPILER="$(npm root)/google-closure-compiler/compiler.jar"
elif compgen -G "closure-compiler\*.jar" > /dev/null; then

# Pick the _first_ matching JAR (there should be only one)

COMPILER=$(ls closure-compiler\*.jar | head -n1)
else
echo "ERROR: Closure Compiler not found."
echo "Install via npm: npm i google-closure-compiler"
echo " OR download the latest jar from:"
echo " https://dl.google.com/closure-compiler/compiler-latest.zip"
echo " and place it in the current directory."
exit 1
fi
echo "Using Closure Compiler: $COMPILER"

# ----------------------------------------------------------------------

# 2. Auto-detect the Closure Library

# ----------------------------------------------------------------------

CLOSURE_ROOT=""

# a) classic sibling checkout

if [ -d "../closure-library/closure/goog" ]; then
CLOSURE_ROOT="../closure-library"

# b) npm-installed library

elif [ -d "$(npm root)/google-closure-library/closure/goog" ]; then
CLOSURE_ROOT="$(npm root)/google-closure-library"

else
echo "ERROR: Closure Library not found."
echo " • Expected sibling directory: ../closure-library"
echo " • Or npm package: google-closure-library"
echo ""
echo "Fix:"
echo " git clone https://github.com/google/closure-library.git ../closure-library"
echo " OR"
echo " npm install google-closure-library"
exit 1
fi

echo "Using Closure Library: $CLOSURE_ROOT"

# ----------------------------------------------------------------------

# 3. Clean old output

# ----------------------------------------------------------------------

rm -f local_blockly_compressed_vertical.js

# ----------------------------------------------------------------------

# 4. Run the compiler

# ----------------------------------------------------------------------

echo "Compiling Scratch-Blocks (vertical layout) ..."
java -jar "$COMPILER" \
  --js='core/**.js' \
  --js='!core/block_render_svg_horizontal.js' \
  --js="$CLOSURE_ROOT/closure/goog/**.js" \
 --js="$CLOSURE_ROOT/third_party/closure/goog/**.js" \
 --generate_exports \
 --warning_level=DEFAULT \
 --compilation_level=SIMPLE_OPTIMIZATIONS \
 --dependency_mode=STRICT \
 --entry_point=Blockly \
 --js_output_file local_blockly_compressed_vertical.js

# ----------------------------------------------------------------------

# 5. Success-check

# ----------------------------------------------------------------------

if [ -s local_blockly_compressed_vertical.js ]; then
echo "Compilation OK -> local_blockly_compressed_vertical.js"
else
echo "Compilation FAILED (empty output file)."
exit 1
fi


# in SWL cublocks-desktop build command to use small RAM
- NODE_OPTIONS="--max-old-space-size=4000" npm run build

- node --max-old-space-size=4096 node_modules/.bin/webpack --env NODE_ENV=production BUILD_TYPE=dist-standalone

---

# Code Review Fixes (December 8, 2026)

**Date**: December 8, 2026
**Branch**: `cublocksDesktop`
**Scope**: CubeAfrica code (desktop app, robotics GUI, Python generator, telemetry server) and the Games & Animations editor's asset loading (section 5). Other upstream Scratch, esptool and driver code was not changed.

Line numbers below are where each fix is in the file after the change.

## 1. Blocks to Python generator

**File**: `scratch-editor/packages/cublocks-gui/src/components/blocks-to-python/blocks-to-python.js`

| What was wrong | What was fixed | Where (line) |
|---|---|---|
| Reporters inside conditions/inputs did not add their imports (e.g. `Pin` for a digital read inside `if`) | New `reporterOpcodes` set records them; merged into the used blocks before imports are written | `reporterOpcodes` (64), `getInputValue` (110), merge in `blocksToPython` (1324) |
| Quotes and backslashes in text broke the Python string | New helper `pyString()` escapes text | `pyString` (67) |
| Words in comparisons became undefined Python names; numbers typed as text must stay numbers | New helper `unquoteIfNumeric()` removes quotes only from numbers | `unquoteIfNumeric` (76), used in `operator_lt/gt/equals/and/or/not` (738 onwards) |
| Empty `forever` / `repeat` / `if` / `else` gave `IndentationError` | New helper `bodyOrPass()` writes `pass` | `bodyOrPass` (102) |
| "repeat N" always generated `range(10)` (number block type not recognised) | `math_positive_number`, `math_whole_number`, `math_integer`, `math_angle` handled | `getInputValue` (113), `control_repeat` (335) |
| Nested `and`/`or`/`not` lost their order | Operator results are put in brackets | `getInputValue` default case (266) |
| "when flag clicked" / "when key pressed" produced invalid lines | Written as comments | `convertBlockToPython` (316) |
| `wait` could output `sleep(None)` | Value cleaned, default 1 | `control_wait` (325) |
| Blocks inside loops/ifs did not trigger imports; empty bodies | Body shares the caller's block list; `pass` for empty bodies | `control_repeat` (335), `control_forever` (441), `control_if` (471), `control_if_else` (561) |
| Duplicate verbose `+ - * /` handlers | One combined handler with clean values | `operator_add/subtract/multiply/divide` (719) |
| `join` of text and number raised `TypeError` | Uses `str(a) + str(b)` | `operator_join` (829) |
| Variable names with spaces were invalid; empty value crashed; "change by" before "set" crashed | New `pyVarName()`; values cleaned; all variables declared `= 0` at the top | `pyVarName` (92), `data_setvariableto` (847), `data_changevariableby` (862), declarations (1548) |
| Several servos: only the last one was created | Pins kept in a set, one `ServoMotor` per pin | `actuators_ActuatorMoveServo` (926), setup (1394) |
| Several touch pins: only the last one was created | Pins kept in a set, one `TouchPad` per pin | setup (1411) |
| Ultrasonic and DHT both used the name `sensor` | Ultrasonic object renamed `ultrasonic` | read (1016), measure (1019), setup (1467) |
| Ultrasonic setup used `Pin` without importing it | Sensor blocks added to the `Pin, PWM, ADC` import list | imports (1358) |
| UART `write` produced `""hello""` | `write(str(value))` | `communication_CommunicationSrialSend` (1097) |
| UART setup typo `baudirate` (MicroPython rejects it) | `baudrate`, and only written when a serial init block exists | UART setup (1543) |
| Blocks after a loop could be written before the loop body | Body first, then the next block | `processBlockRecursively` (1259) |
| Settings from deleted blocks stayed in the code | All state reset at the start of every generation | `blocksToPython` (1275) |

## 2. Robotics GUI (serial connection)

**File**: `scratch-editor/packages/cublocks-gui/src/components/gui/gui.jsx`

| What was wrong | What was fixed | Where (line) |
|---|---|---|
| Debounce timer overwrote the Blockly listener, so the listener was never removed | Separate `codeUpdateTimerRef` | 243, 270 |
| Disconnect did not close the port (reader still locked), so reconnecting failed | Reader lock released before `close()`, also when the read loop ends | 319 |
| One failed write left the port locked; Run/Stop/Upload then all failed | New `writeSerial()` always releases the writer | `writeSerial` (408) |
| Stop / Reset / Run had no error handling | `try/catch` added | `stopExecution` (431), `softReset` (445), `runCode` (459) |
| Upload kept the writer locked after an error | Writer released in `finally` | `uploadToMainPy` (489) |

**File**: `scratch-editor/packages/cublocks-gui/src/components/Toast/Toast.jsx`

| What was wrong | What was fixed | Where (line) |
|---|---|---|
| Timer restarted on every re-render, so messages could stay forever | `onClose` kept in a ref; timer restarts only for a new message | 6 |

## 3. Desktop app (Electron)

**File**: `cublocks-desktop/src/main/index.js`

| What was wrong | What was fixed | Where (line) |
|---|---|---|
| Window sizes used `_windows.main.width`, which does not exist | New `getMainWindowSize()` | 98 |
| Camera and microphone always blocked on Linux | Allowed on Windows and Linux | `handlePermissionRequest` (269) |
| Web links opened inside the app with Node.js access (Electron 22+ removed the `new-window` event) | `http(s)` links open in the system browser | `setWindowOpenHandler` (336) |
| AI window gave the Teachable Machine website Node.js access | Node integration off, context isolation on | `createAiWindow` (500) |
| Project saves never detected (wrong MIME type) | Accepts `.sb3` / `.cube` and their MIME types | `getIsProjectSave` (622) |
| Opening a non-project file could crash the main process | Checks the file was accepted first | `second-instance` (767), `open-file` (788) |
| Double-clicked project files never loaded (context cleared too early) | Launch context only cleared after the GUI reads the data | `get-initial-launch-context` (1057) |
| No message when the file could not be read | Error dialog | `get-initial-project-data` (1079) |
| "Failed to load project" dialog never appeared (no handler) | New `show-error-dialog` handler | 1088 |

**File**: `cublocks-desktop/src/main/ScratchDesktopTelemetry.js`

| What was wrong | What was fixed | Where (line) |
|---|---|---|
| "App closed" recorded twice per session | Recorded once | `appWillClose` (50) |
| Save could show "Save Failed" when telemetry data was missing | Empty data used instead of crashing | `projectSaveCompleted` (76) |

**File**: `cublocks-desktop/src/main/telemetry/TelemetryClient.js`

| What was wrong | What was fixed | Where (line) |
|---|---|---|
| Online check always said "online" (looked up an IP address locally) | Resolves the telemetry server's host name | `_updateNetworkStatus` (283) |

**File**: `cublocks-desktop/src/renderer/index.js`

| What was wrong | What was fixed | Where (line) |
|---|---|---|
| micro:bit picker showed the splash screen (`usb` route missing) | `usb` route added | 19 |
| Whole project file sent to an IPC channel nobody listened to | Removed; the GUI loads the file itself | 49 |

**File**: `cublocks-desktop/src/renderer/usb.jsx`

| What was wrong | What was fixed | Where (line) |
|---|---|---|
| Device selection reset whenever the list updated | Keeps the selection if the device is still there | 15 |

**File**: `cublocks-desktop/src/main/FileFilters.js`

| What was wrong | What was fixed | Where (line) |
|---|---|---|
| No `.sb3` filter in save/open dialogs | `SB3` filter added | 22, 69 |

## 4. Telemetry server

**File**: `telemetry-server/server.js`

| What was wrong | What was fixed | Where (line) |
|---|---|---|
| Anyone could send 10 MB requests | Limit 100 KB | 12 |
| Dashboard password written in the code (now public) | Read from `DASHBOARD_USER` / `DASHBOARD_PASS`; dashboard off if not set | 22, `auth` (30) |
| One event without a valid timestamp crashed the dashboard and CSV export | Bad events skipped | `loadEvents` (77) |
| Event data could inject scripts into the dashboard | New `safeJson()` escapes data put into `<script>` | `safeJson` (88), used at 513 |
| Event without platform crashed the dashboard | Missing platform handled | `calculateOnline` (137) |
| Session length and retention always 0 (events read newest first) | Analytics run on events sorted oldest first | dashboard route (448) |

**File**: `telemetry-server/views/dashboard.ejs`

| What was wrong | What was fixed | Where (line) |
|---|---|---|
| Event without platform crashed the "Recent events" table | Missing platform shows `-` | 140 |

**File**: `.gitignore` (line 146) and `telemetry-server/telemetry-events.jsonl`

- Real user telemetry data is no longer tracked by git and is ignored from now on.

## 5. Games & Animations online: sprites not appearing on the stage

**Problem**: On the hosted editor (`https://cublocks.thecubeafrica.com/GamesAnimations/`), the sprite library showed its pictures, but a chosen sprite (for example Abby) never appeared on the stage. Costumes, backdrops and sounds did not load.

**Cause**: Commit `797279de` ("updating gui to fetch assets locally") made the editor load assets from `/static/assets/...`. The leading `/` points at the root of the website, not at the `/GamesAnimations/` folder:

- Requested: `https://cublocks.thecubeafrica.com/static/assets/<file>.svg/` (does not exist, error)
- Real location: `https://cublocks.thecubeafrica.com/GamesAnimations/static/assets/<file>.svg`

The library thumbnails used a relative address, which is why they still showed. All 1,331 library files are in the build; only the address was wrong.

**File**: `scratch-editor/packages/scratch-gui/src/lib/legacy-storage.ts`

| What was wrong | What was fixed | Where (line) |
|---|---|---|
| Costumes, backdrops, sounds and library thumbnails requested from the site root (`/static/assets/...`) with a stray `/` after the file name | Full address built from the page's own address (`new URL("static/assets/<file>", document.baseURI)`), so it works in any folder, in the desktop app and inside scratch-storage's fetch worker (a plain relative path resolved to `chunks/static/assets/...` there); if an asset host is set, it is still used | `getAssetGetConfig` (148) |

**File**: `scratch-editor/packages/scratch-gui/src/components/library/library.jsx`

| What was wrong | What was fixed | Where (line) |
|---|---|---|
| Stray `/` after the file name in thumbnail addresses | Removed, so thumbnails and costumes use the same address | `getItemIcons` (99, 109) |

**File**: `cublocks-desktop/webpack.renderer.js`

| What was wrong | What was fixed | Where (line) |
|---|---|---|
| The desktop app copied `scratch-gui/dist/static`, which does not contain the 1,331 library files (`<md5>.svg/png/wav`), so thumbnails were blank and chosen sprites showed "?" (error: `Cannot read properties of null (reading 'encodeDataURI')`) | Also copies `scratch-gui/static/assets` (the library) into the app's `static/assets` | `CopyWebpackPlugin` patterns |

**Deploy the fix**:

- Website: rebuild scratch-gui, then copy the contents of `scratch-editor/packages/scratch-gui/build` to the `/GamesAnimations/` folder on the server.
- Desktop: rebuild scratch-gui, then restart the app (`npm start` in `cublocks-desktop`). The copy settings are only read when the app starts.

The desktop app uses the same address, so both parts of the fix are needed there. Robotics mode still loads sprites from Scratch's servers, which needs internet.

## 6. How to check the fixes

Build the editor and start the app (first-time setup: see **Quick Start**, steps 3 and 4):

```bash
cd ~/CublocksV2/scratch-editor
NODE_OPTIONS="--max-old-space-size=2048" npm run build -w packages/scratch-gui
NODE_OPTIONS="--max-old-space-size=2048" npm run build -w packages/cublocks-gui

cd ~/CublocksV2/cublocks-desktop
npm install
npm start
```

Then check:

1. The Cublocks window opens (keep the terminal open; **Ctrl+C** stops the app).
2. Open **Robotics**, connect an ESP32, then use **Run** and **Upload**.
3. Disconnect and connect again: it should work without restarting.
4. Build a program with a repeat block, a variable and the ultrasonic sensor, and check the Python tab.
5. Double-click a `.cube` file: the app should open with the project loaded.
6. Start the telemetry server with `DASHBOARD_PASS` set and open `/dashboard`.
7. Online: open `https://cublocks.thecubeafrica.com/GamesAnimations/`, choose a sprite (for example Abby): it should appear on the stage. If not, press **F12**, open the **Network** tab, choose the sprite again and look for red (failed) addresses.

## 7. Known issues (not fixed yet)

- Opening a second file while the same mode is already on screen does not load it.
- Leftover copies could be deleted: `gui copy.jsx`, `server copy.js`, `blocks-to-python/temp.js`.
- The `scratch-editor` workspace list still includes `*-mobile` packages that do not exist (harmless).
- **Action needed**: change the telemetry dashboard password on the live server; the old one was public.

---

# Design and Usability Updates (December 11, 2026)

**Date**: December 11, 2026
**Branch**: `cublocksDesktop`
**Scope**: Look and feel of both modes (Games & Animations and Robotics), the desktop start screen, a first-run tutorial and a new serial terminal. Changes are made in both GUIs (`scratch-gui` = Games & Animations, `cublocks-gui` = Robotics) unless a section says otherwise.

Line numbers below are where each change is in the file after the change.

## 1. Dropdown menus: plain white

The File, Edit and Settings menus (and the Language / Color Mode submenus) were see-through with brown text, hard to read over the editor. They are now a plain white list: thin grey border, square corners, no shadow, normal-weight dark text, full-width items with a light red highlight and red text on hover, and a thin line between groups.

**Files**: `components/menu/menu.css` (both GUIs)

| What changed | Where (line) |
|---|---|
| Plain white menu panel, dark text | `.menu` (3) |
| Light red hover / active / expanded item | `.menu-item.active` (35) |
| Thin divider between groups | `.menu-section` (47) |
| Submenus and their scrollbar match the white menu | `.submenu > .menu` (69) |

**Files**: `components/menu-bar/settings-menu.css` and `components/menu-bar/language-menu.jsx` (both GUIs)

| What changed | Where (line) |
|---|---|
| The check mark, submenu arrow and language globe are white images; they are now shown dark grey so they are visible on the white menu | `settings-menu.css` `.check, .expand-caret, .white-icon` (71); `language-menu.jsx` `styles.whiteIcon` (61) |

## 2. Tab labels easier to read

The inactive tabs (Costumes, Sounds in Games & Animations; Python, Terminal in Robotics) used a faint 75% transparent grey on pink.

**File**: `components/gui/gui.css` (both GUIs)

| What changed | Where (line) |
|---|---|
| Solid dark red (`#4a1018`), bold text on inactive tabs | `.tab` (90) |
| Dark icons on inactive tabs (`grayscale(100%) brightness(0.3)`) | `.tab img` (142) |

## 3. Logo: the "b" is visible

The "b" in the Cublocks logo was orange-red (`#F05000`), almost the same colour as the red menu bar, so it disappeared. Only the "b" was recoloured to bright yellow, keeping its shading and smooth edges.

**File**: `components/menu-bar/cublocks.svg` (both GUIs; the logo is a PNG inside the SVG)

Note: if the designer has the original logo file, update it there too.

## 4. Desktop start screen redesigned

**Folder**: `cublocks-desktop/src/renderer` (desktop app only; no editor rebuild needed, just restart the app)

- Light, warm background in the brand colours instead of the strong pink-to-blue gradient.
- The large faint Cube logo stays in the background (`icon/icon.png`, 7% opacity).
- Cublocks logo at the top, bold "Choose Your Adventure!" title and a short subtitle.
- Two large mode cards: **Games & Animations** (red) and **Robotics Playground** (blue), each with an SVG icon, a one-line description and a **Start** button. Cards lift on hover and show a yellow outline with the keyboard.
- Emojis replaced with SVG icons drawn in the card colours (controller and robot), so they look the same on every computer.
- Floating emojis and stars replaced with a few faint floating blocks.
- The mascot with its rotating speech bubble stays at the bottom.
- Confetti in the chosen mode's colours, then a fade-out. **Bug fixed**: the fade-out never ran before (the class was added to `<body>` but the style expected it on the splash).
- Cards stack on small windows; animations stop if the computer asks for reduced motion.

| File | What changed | Where (line) |
|---|---|---|
| `splash.jsx` | Floating block list | `BLOCKS` (10) |
| `splash.jsx` | SVG icons | `GamepadIcon` (21), `RobotIcon` (35) |
| `splash.jsx` | Fade-out state (bug fix) | `leaving` (54), `handleSelect` (116) |
| `splash.jsx` | New layout: logo, title, cards, mascot | from `<header>` (168) |
| `splash.css` | Background Cube logo | `.splashWrap::before` (27) |
| `splash.css` | Fade-out | `.splashWrap.leaving` (41) |
| `splash.css` | Mode cards | `.card` (120) |
| `splash.css` | Mascot and speech bubble | `.mascot` (220) |
| `i18n.js` | New English and Swahili texts: `splash_subtitle`, `games_desc`, `robotics_desc`, `start` | English (20), Swahili (37) |

## 5. "Getting Started" tutorial on first use

The first time someone opens a mode, the "Getting Started" tutorial cards (`intro-move-sayhello`) open automatically once the project has loaded, at their usual place: bottom of the code area, next to the block palette. It is shown only once per mode; users can still open it from **Tutorials**. The flag is stored in localStorage, so it is once per computer (desktop) or per browser (website).

**Files**: `containers/gui.jsx` (both GUIs)

| What changed | Where (line) |
|---|---|
| Flag name: `cublocks:firstRunTutorialShown` (Games & Animations), `cublocks:firstRunTutorialShown:robotics` (Robotics) | `FIRST_RUN_TUTORIAL_KEY` (34) |
| Opens the tutorial when the project finishes loading | `componentDidUpdate` (76) |
| Checks and saves the flag; skipped in player-only mode or if cards are already open | `showFirstRunTutorial` (82) |
| Redux action that opens the deck (Robotics line number; same in both) | `onShowFirstRunTutorial` (212) |

To see it again for testing, run in the app's developer console (**Ctrl+Shift+I** → Console), then restart:

```js
localStorage.removeItem('cublocks:firstRunTutorialShown')           // Games & Animations
localStorage.removeItem('cublocks:firstRunTutorialShown:robotics')  // Robotics
```

## 6. Serial terminal redesigned (Robotics)

The terminal was a black box built from inline styles in `gui.jsx`, with no status, no controls and no command history. It is now its own component with a soft slate colour scheme (lighter than before) and the Cublocks red as accent.

- **Header**: "Serial Terminal" title, status badge (green "Connected" with a soft pulse, grey "Not connected"), and **Connect/Disconnect**, **Stop** (Ctrl+C), **Reset** (soft reset) and **Clear** buttons.
- **Output**: readable monospace text, scrolls to the newest line; when empty it explains what to do ("No board connected…" / "Waiting for output…").
- **Input**: `>>>` prompt, text box and **Send** button; **↑ / ↓** recall previous commands, **Ctrl+C** stops, **Ctrl+L** clears. Disabled while no board is connected.
- **Tab icons**: the Terminal tab reused the white Python icon, which vanished when the tab was selected. New red SVG icons: `</>` for Python and `>_` for Terminal (they also replace an icons8 image that needed an attribution credit).

| File | What changed | Where (line) |
|---|---|---|
| `cublocks-gui/src/components/terminal-panel/terminal-panel.jsx` | New terminal component | new file |
| `cublocks-gui/src/components/terminal-panel/terminal-panel.css` | Terminal styles (slate theme) | new file |
| `cublocks-gui/src/components/gui/icon--python.svg`, `icon--terminal.svg` | New tab icons | new files |
| `cublocks-gui/src/components/gui/gui.jsx` | New icon imports | `pythonIcon` (47), `terminalIcon` (832) |
| `cublocks-gui/src/components/gui/gui.jsx` | Import and use of the new terminal (replaces about 110 lines of inline styles) | `import TerminalPanel` (58), `<TerminalPanel>` (926) |

## 7. How to apply and check today's changes

```bash
cd ~/CublocksV2/scratch-editor
NODE_OPTIONS="--max-old-space-size=2048" npm run build -w packages/scratch-gui
NODE_OPTIONS="--max-old-space-size=2048" npm run build -w packages/cublocks-gui

cd ~/CublocksV2/cublocks-desktop
npm start
```

Then check:

1. The start screen shows the new design, with the faint Cube logo behind it and the SVG icons on the cards.
2. Open **File**, **Edit** and **Settings**: plain white menus, icons visible.
3. Inactive tabs are easy to read; the "b" in the logo is yellow.
4. On first open of each mode, the "Getting Started" tutorial appears at the bottom of the code area.
5. In Robotics, open **Terminal**: connect an ESP32, send `print("Hello")`, try ↑ for history, **Stop**, **Reset** and **Clear**.

## 8. Notes and open items

- The terminal still shows a typed command twice (the terminal adds `>>> command` and the board echoes it). Not changed yet.
- The first-run tutorial in Robotics uses Scratch's "Getting Started" content (sprites, not robotics). A robotics-specific tutorial could be made.
- The website build (`scratch-gui/build`) needs to be copied to `/GamesAnimations/` on the server again to get today's Games & Animations changes online.
