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

### 5. Deploy the editors online

- Games & Animations: copy the contents of `scratch-editor/packages/scratch-gui/build` to `/GamesAnimations/` on the server.
- Robotics: copy the contents of `scratch-editor/packages/cublocks-gui/build` to `/Robotics/` on the server.

Build with `NODE_ENV=production` for the website. **Do not upload the build's own `index.html`**: each folder has a custom loading page. Raise the `?v=` number in it after every upload. Full steps: "Website Fixes and Updates (December 14, 2026)", Part E, at the bottom of this file.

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

---

# Website Fixes and Updates (December 14, 2026)

Today's work was on the website (`https://cublocks.thecubeafrica.com`): sprites not loading, menu buttons not working, a new start page and new loading screens.

## Part A: Sprites not loading online

### A1. The problem

On the website (`https://cublocks.thecubeafrica.com/GamesAnimations/`), choosing a sprite from the library (for example Abby) did nothing. No sprite appeared and no error was shown. Clearing the browser cache did not help. The desktop app was not affected.

### A2. The cause

The editor downloads sprite costumes and sounds with a background worker file, `chunks/fetch-worker.<hash>.js`. The `scratch-storage` package was built with webpack's default `publicPath` of `'/'`, so the browser looked for the worker at the **site root**:

- Requested: `https://cublocks.thecubeafrica.com/chunks/fetch-worker….js` → **404**
- Real location: `https://cublocks.thecubeafrica.com/GamesAnimations/chunks/fetch-worker….js`

The worker never started, so the editor waited forever for the costume. The desktop app loads the editor from the root folder, which is why it worked there.

### A3. Files changed

| File | Change | Lines |
|------|--------|-------|
| `scratch-editor/packages/scratch-storage/webpack.config.js` | Added `publicPath: 'auto'`, so the worker is loaded from the same folder as `gui.js` (works in any sub-folder) | 12–17 |
| `scratch-editor/packages/scratch-storage/src/FetchWorkerTool.ts` | If the worker fails to load or crashes, the editor now gives up on it and downloads assets directly (instead of waiting forever) | 74–86 |

### A4. How to build and deploy the website

Build `scratch-storage` first, then `scratch-gui` in production mode:

```bash
cd ~/CublocksV2/scratch-editor
NODE_OPTIONS="--max-old-space-size=2048" npm run build -w packages/scratch-storage
NODE_ENV=production NODE_OPTIONS="--max-old-space-size=2048" npm run build -w packages/scratch-gui
```

Check that the fix is in the build (should print `1`):

```bash
cd ~/CublocksV2/scratch-editor/packages/scratch-gui
grep -c "fetch worker failed to load" build/gui.js
```

Package the build **without** its `index.html`:

```bash
cd ~/CublocksV2/scratch-editor/packages/scratch-gui/build
tar -czf ~/GamesAnimations-upload.tar.gz --exclude=./index.html .
```

On the server:

1. Extract the archive in `/GamesAnimations/`, replacing the old files.
2. **Keep the custom `index.html`** (the 12 KB loading page). Do not replace it with the build's `index.html`.
3. In that `index.html`, raise the version on every deploy so browsers fetch the new code, for example `<script defer src="gui.js?v=2026-12-14-2"></script>`.
4. Delete the uploaded archive.

### A5. How to check

1. Open the site in an incognito window.
2. Open DevTools → **Network** and type `fetch-worker` in the filter.
3. Add a sprite from the library.
4. The worker loads with status **200** from `/GamesAnimations/chunks/…`, and the sprite appears on the stage.

Tested on December 14, 2026: Abby, Batter, Guitar, Cat 2, Buildings and the backdrop all load on the live site.

## Part B: Menu buttons not working online

### B1. The problem

On the website, these buttons did nothing when clicked:

- **AI** (Games & Animations)
- **LINK** (Robotics)
- **Change Mode** (both modes)

### B2. The cause

The buttons were wired only for the desktop app. They called functions that the desktop app passes in (`onClickAiButton`, `onClickLinkButton`, `onClickMyButton`). On the website these functions do not exist, so a click did nothing. The website versions were already in the code but commented out (`// for website`).

### B3. The fix

Each button now uses the desktop function when it exists and the website action otherwise, so **one build works in both places**:

| Button | Desktop app | Website |
|--------|-------------|---------|
| AI | unchanged | opens Teachable Machine in a new tab |
| LINK | unchanged | opens `https://link.thecubeafrica.com/` in a new tab |
| Change Mode | unchanged | goes to `https://cublocks.thecubeafrica.com/splash.html` |

| File | Change | Lines |
|------|--------|-------|
| `scratch-editor/packages/scratch-gui/src/components/menu-bar/menu-bar.jsx` | AI and Change Mode: website fallback | 873, 895 |
| `scratch-editor/packages/cublocks-gui/src/components/menu-bar/menu-bar.jsx` | LINK and Change Mode: website fallback | 1007, 1029 |

Build both editors after this change:

```bash
cd ~/CublocksV2/scratch-editor
NODE_ENV=production NODE_OPTIONS="--max-old-space-size=2048" npm run build -w packages/scratch-gui
NODE_ENV=production NODE_OPTIONS="--max-old-space-size=2048" npm run build -w packages/cublocks-gui
```

## Part C: New website start page (`splash.html`)

The website start page ("Choose Your Adventure!") now has the same design as the desktop app's start screen:

- Cublocks logo, faint Cube logo in the background, floating blocks
- Red **Games & Animations** card and blue **Robotics Playground** card with SVG icons (no emojis) and Start buttons
- Confetti and fade-out when a mode is chosen; the cards link to `/GamesAnimations/` and `/Robotics/`
- Robot mascot with a speech bubble that changes every 5 seconds
- **EN | SW** language switch (website only). It is saved with the same setting name as the app, `cublocks-locale`, and uses the same English and Swahili texts.
- Works on phones (cards stack in one column)

It is a single file: the images are embedded, so only `splash.html` needs uploading.

**Location on the server:** `public_html/splash.html` (top folder of the site). This file is not part of the repository build.

## Part D: New loading screens for the online editors

The loading pages of both online editors (`/GamesAnimations/index.html` and `/Robotics/index.html`) were redesigned to match the start page.

**Bugs fixed:**

- The old page looked for an `#app-content` element that does not exist and crashed (`TypeError … reading 'style'`), so its finishing steps never ran.
- `gui.js` was loaded without a version, so browsers could keep an old cached copy after an upload.
- The progress bar stayed empty until the whole `gui.js` (about 17 MB) had downloaded, so the page looked stuck.

**New design and behaviour:**

- Same background as the start page; the rocket and smoke emojis are replaced with the mode's SVG icon (red gamepad for Games & Animations, blue robot for Robotics)
- The progress bar starts moving at once, slows down near 90%, and reaches 100% only when the editor has really loaded; then the loading screen fades away
- English or Swahili text, following the language chosen on the start page
- Unused Font Awesome and Google Fonts links removed

**Location on the server:**

| File | Script line |
|------|-------------|
| `public_html/GamesAnimations/index.html` | `<script defer src="gui.js?v=2026-12-14-4"></script>` |
| `public_html/Robotics/index.html` | `<script defer src="gui.js?v=2026-12-14-2"></script>` |

These custom pages replace the `index.html` made by the build. **When uploading a new build, do not upload the build's own `index.html`**, and raise the `?v=` number in the custom page (for example `-5`, `-6`, ...) so browsers download the new `gui.js`.

`public_html/loading/index.html` is an old copy of the loading page. It loads no editor (there is no `gui.js` in that folder), and nothing on the homepage links to it, so it can be left alone or deleted.

## Part E: Deploy checklist (website)

1. Build:
   ```bash
   cd ~/CublocksV2/scratch-editor
   NODE_OPTIONS="--max-old-space-size=2048" npm run build -w packages/scratch-storage
   NODE_ENV=production NODE_OPTIONS="--max-old-space-size=2048" npm run build -w packages/scratch-gui
   NODE_ENV=production NODE_OPTIONS="--max-old-space-size=2048" npm run build -w packages/cublocks-gui
   ```
2. Package each build without its `index.html`:
   ```bash
   cd ~/CublocksV2/scratch-editor/packages/scratch-gui/build
   tar -czf ~/GamesAnimations-upload.tar.gz --exclude=./index.html .
   cd ~/CublocksV2/scratch-editor/packages/cublocks-gui/build
   tar -czf ~/Robotics-upload.tar.gz --exclude=./index.html .
   ```
3. Extract `GamesAnimations-upload.tar.gz` in `public_html/GamesAnimations/` and `Robotics-upload.tar.gz` in `public_html/Robotics/`, then delete the archives.
4. Raise the `?v=` number in each folder's custom `index.html`.
5. Test in an incognito window:
   - `splash.html`: both cards open their mode; EN | SW switch works
   - Each mode: loading bar moves, then the editor appears
   - Games & Animations: adding a sprite (for example Abby) shows it on the stage; **AI** opens Teachable Machine
   - Robotics: **LINK** opens Cube LINK
   - Both modes: **Change Mode** returns to `splash.html`
6. Check the desktop app still works the same (`cd ~/CublocksV2/cublocks-desktop && npm start`): sprites load, and AI, LINK and Change Mode use the desktop actions.

## Part F: Open items

- ~~The terminal in Robotics still shows a typed command twice.~~ Fixed on December 18, 2026.
- A robotics-specific first-run tutorial could replace Scratch's "Getting Started".
- Telemetry server certificate (`cublockstelemetry.thecubeafrica.com`) still needs fixing on the server.
- Delete the unused `public_html/GamesAnimations/build/` folder and `build.tar.gz` on the server.
- `splash.html` and the two loading pages live only on the server; consider keeping copies in the repository (for example in a `website/` folder).

---

# Python Tab Works Like Thonny (December 18, 2026)

The **Python** tab in Robotics mode now has the main features of Thonny, so pupils can manage the ESP32's files and run Python without leaving Cublocks.

## 1. What it can do

| Feature | How to use it |
|---------|---------------|
| Several files open at once | Tabs above the editor. With many tabs the tab row scrolls sideways (mouse wheel or scrollbar) instead of making the page wider; the tab you work on stays in view, and long names end with "…" (full name on hover). The first tab, **From blocks**, is the code made from the blocks (as before). Files on the board show as `[ name.py ]`, and unsaved changes show `*`. |
| New file | **New** (Ctrl+N) |
| Open | **Open** (Ctrl+O), then **This computer** or **MicroPython device** |
| Save / Save as | **Save** (Ctrl+S) saves back to where the file came from. **Save as** (Ctrl+Shift+S) asks **This computer** or **MicroPython device**. Saving as `main.py` on the board makes it run every time the board starts. |
| This computer half | Desktop app: starts in your home folder (then remembers the last folder). The folder button opens the app's "choose a folder" window; the row with ↑ goes to the folder above. Hidden files are not shown. Web browser (Chrome/Edge): press **Choose folder** to show a folder. |
| Board file dialog | Lists the files and folders on the board with their sizes (bytes). Double-click a folder to open it; the up arrow goes back. Inside a folder its name is shown (e.g. `MicroPython device › lib`); at the top level nothing extra is shown. |
| Files panel | Left side (**Files** button shows or hides it), in two halves with a divider you can drag (or move with the arrow keys): **MicroPython device** on top and **This computer** below, each with file sizes. **One click shows a file's code in the editor**; **Run** then runs it. **Upload to board** copies the selected computer file into the board folder shown above; **Download** copies the selected board file into the computer folder shown below (desktop app). Both ask before replacing a file with the same name. **Delete** removes the selected board file (click twice to confirm). |
| Run | **Run** (F5) runs the code in the open tab on the board. Output and errors appear in the Shell. If the tab has no code (for example **From blocks** with no blocks yet), a message says so; if a file printed nothing (a module that only defines functions), the message says that too. |
| Stop | **Stop** (Ctrl+F2) stops the running program (Ctrl+C), including a `main.py` that runs forever. |
| Shell | Below the editor: the board's `>>>` prompt, with Connect / Disconnect, Stop, Reset and Clear. Thonny colours on a white background: purple `>>>`, black for what you type, blue for what the program prints, red for errors, grey for board messages. The Terminal tab uses the same colours. |

**Saving to This computer in the desktop app** uses the app's own Save window (the browser's file-writing permission is refused by the desktop app and used to leave an empty 0-byte file). In a web browser the browser's Save window is used, with a download as fallback.

**Board did not answer properly (fixed December 18):** right after connecting, a busy board can answer Ctrl+A late and several times ("raw REPL; CTRL-B to exit" repeated). This was shown as a long red error. Now the extra greetings are ignored, the page waits longer on each try without pressing Ctrl+A again, a Stop pressed while the board is still getting ready is applied as soon as the program starts, and error messages are kept short.

In the desktop app, **Save** on a file from this computer writes it back directly, **Save as** and **Open** use the app's own windows.

Board jobs (open, save, delete) wait for each other, so clicking quickly does not cause "board is busy" errors. Clicking the file tabs no longer jumps back to the **Code** tab.

Board files are saved through a temporary file and then renamed, so a pulled cable cannot leave half a file on the board.

## 2. How it works

The page talks to MicroPython's **raw REPL** (Ctrl+A) over the same USB serial connection, as Thonny does. While the Python tab reads or writes files, the board's answers go to the Python tab instead of the Terminal; afterwards the board returns to the normal `>>>` prompt. File contents travel as hex, so any character (Swahili, symbols) is kept exactly.

## 3. Other fix

**The Terminal showed every typed command twice.** The board already echoes what you type after its own `>>> ` prompt, and the page added the command a second time. The page no longer adds it.

## 4. Files

| File | Change |
|------|--------|
| `scratch-editor/packages/cublocks-gui/src/lib/micropython-device.js` | **New.** Talks to the board: list folders, read, write, delete files, run and stop a script |
| `scratch-editor/packages/cublocks-gui/src/components/python-workspace/python-workspace.jsx` | **New.** The Thonny-style Python tab (toolbar, file tabs, dialogs, Files panel, Shell) |
| `scratch-editor/packages/cublocks-gui/src/components/python-workspace/python-workspace.css` | **New.** Its styles |
| `scratch-editor/packages/cublocks-gui/src/components/gui/gui.jsx` | Python tab uses the new workspace; serial data goes to the workspace while it talks to the board; terminal output capped at 100,000 characters; command echo fix; menu-bar Run/Upload wait if the board is busy |
| `scratch-editor/packages/cublocks-gui/src/components/terminal-panel/terminal-panel.jsx` and `.css` | Smaller "Shell" version for the Python tab |
| `cublocks-desktop/src/main/FileFilters.js` | "Python File" (.py) type in the desktop Save window |
| `cublocks-desktop/src/main/index.js` | Desktop windows for the Python tab: choose a folder, Save and Open a .py file (`cb-choose-folder`, `cb-save-python-file`, `cb-open-python-file`) |
| `scratch-editor/packages/cublocks-gui/src/lib/computer-files.js` | **New.** Lists and reads/writes files on this computer (desktop: Node `fs`; browser: folder picker) |

The old single editor (`components/AceTab/AceTab.jsx`) is no longer used by the Python tab.

## 5. Build

```bash
cd ~/CublocksV2/scratch-editor
NODE_ENV=production NODE_OPTIONS="--max-old-space-size=2048" npm run build -w packages/cublocks-gui
```

For the website, upload `cublocks-gui/build` to `/Robotics/` without its `index.html` and raise the `?v=` number in `/Robotics/index.html`. The desktop app picks the change up on its next build (`cd ~/CublocksV2/cublocks-desktop && npm start`).

## 6. Testing

Tested in Chromium against a simulated MicroPython board (raw REPL protocol, real Python execution): listing files and folders, opening from the Files panel and the dialog, saving a new file and re-saving it, a 400-line file with Swahili characters, running a script with output and an error, stopping an endless loop, deleting a file, and the Shell. Still to test on a real ESP32.

---

# Robotics Tutorial Videos (December 21, 2026)

Robotics mode has its own tutorials, made from one screen recording and the videos/photos of the real board. They are only in Robotics; Games & Animations is unchanged.

**Robotics shows only Robotics tutorials.** Scratch's tutorials (Getting Started, Animate a Sprite, …) and their Animation / Art / Music / Games / Stories filter buttons are hidden in Robotics; they stay in Games & Animations.

**First run:** the first time the Robotics editor opens, **Connect your board** opens by itself (before, Scratch's "Getting Started" did). People who already saw "Getting Started" there see it once too.

## 2. How it works

The page talks to MicroPython's **raw REPL** (Ctrl+A) over the same USB serial connection, as Thonny does. While the Python tab reads or writes files, the board's answers go to the Python tab instead of the Terminal; afterwards the board returns to the normal `>>>` prompt. File contents travel as hex, so any character (Swahili, symbols) is kept exactly.

## 3. Other fix

**The Terminal showed every typed command twice.** The board already echoes what you type after its own `>>> ` prompt, and the page added the command a second time. The page no longer adds it.

## 4. Files

| File | Change |
|------|--------|
| `scratch-editor/packages/cublocks-gui/src/lib/micropython-device.js` | **New.** Talks to the board: list folders, read, write, delete files, run and stop a script |
| `scratch-editor/packages/cublocks-gui/src/components/python-workspace/python-workspace.jsx` | **New.** The Thonny-style Python tab (toolbar, file tabs, dialogs, Files panel, Shell) |
| `scratch-editor/packages/cublocks-gui/src/components/python-workspace/python-workspace.css` | **New.** Its styles |
| `scratch-editor/packages/cublocks-gui/src/components/gui/gui.jsx` | Python tab uses the new workspace; serial data goes to the workspace while it talks to the board; terminal output capped at 100,000 characters; command echo fix; menu-bar Run/Upload wait if the board is busy |
| `scratch-editor/packages/cublocks-gui/src/components/terminal-panel/terminal-panel.jsx` and `.css` | Smaller "Shell" version for the Python tab |
| `cublocks-desktop/src/main/FileFilters.js` | "Python File" (.py) type in the desktop Save window |
| `cublocks-desktop/src/main/index.js` | Desktop windows for the Python tab: choose a folder, Save and Open a .py file (`cb-choose-folder`, `cb-save-python-file`, `cb-open-python-file`) |
| `scratch-editor/packages/cublocks-gui/src/lib/computer-files.js` | **New.** Lists and reads/writes files on this computer (desktop: Node `fs`; browser: folder picker) |

The old single editor (`components/AceTab/AceTab.jsx`) is no longer used by the Python tab.

## 5. Build

```bash
cd ~/CublocksV2/scratch-editor
NODE_ENV=production NODE_OPTIONS="--max-old-space-size=2048" npm run build -w packages/cublocks-gui
```

For the website, upload `cublocks-gui/build` to `/Robotics/` without its `index.html` and raise the `?v=` number in `/Robotics/index.html`. The desktop app picks the change up on its next build (`cd ~/CublocksV2/cublocks-desktop && npm start`).

## 6. Testing

Tested in Chromium against a simulated MicroPython board (raw REPL protocol, real Python execution): listing files and folders, opening from the Files panel and the dialog, saving a new file and re-saving it, a 400-line file with Swahili characters, running a script with output and an error, stopping an endless loop, deleting a file, and the Shell. Still to test on a real ESP32.

---

# Robotics Tutorial Videos (December 21, 2026)

Robotics mode has its own tutorials, made from one screen recording and the videos/photos of the real board. They are only in Robotics; Games & Animations is unchanged.

**Robotics shows only Robotics tutorials.** Scratch's tutorials (Getting Started, Animate a Sprite, …) and their Animation / Art / Music / Games / Stories filter buttons are hidden in Robotics; they stay in Games & Animations.

**First run:** the first time the Robotics editor opens, **Connect your board** opens by itself (before, Scratch's "Getting Started" did). People who already saw "Getting Started" there see it once too.

## 1. The four tutorials (Tutorials → Robotics)

| Tile | Cards |
|------|-------|
| **Connect your board** | Plug in the board and click Connect (video from 0 s) · Add the ESP32 blocks (from 5.5 s) · More things to try |
| **Turn an LED on** | Push an LED into the board (photo) · Start with "when ESP32 starts" and "forever" (from 9 s) · Set the pin to HIGH and click Upload: the LED turns on (from 14.5 s) · More things to try |
| **Turn an LED off** | Change HIGH to LOW and click Upload: the LED turns off (from 56.5 s) · More things to try |
| **Blink an LED** | Watch the whole video, from connecting to blinking (full 2 min) · Add "wait 1 seconds", the pin LOW, "wait 1 seconds", then Upload (from 70 s) · Your LED blinks! (video of the real board) |

Each video card **starts playing by itself** when the card opens, at its own step of the screen recording, and **plays on to the end of the full 2-minute video** (you can also drag the bar to any part). Shrinking the card pauses it; opening it again continues. If the browser does not allow sound before the first click, the video plays without sound (the recording has only mouse clicks). When the video ends it goes back to that step's start, so pressing play replays it. The last card ("More things to try!") offers the next tutorials, in the order Connect → On → Off → Blink.

## 2. How it works

- The videos and pictures ship **inside the app** (`static/assets/`), so the tutorials work without internet, on the website and in the desktop app. (Scratch's own tutorials stream from Wistia.)
- Tutorial cards can show a video from the app (`localVideo`, with optional `start` in seconds, and an optional `end` to stop early) and a picture from the app (`imageSrc`). The start is also put in the video address (`#t=`), so the browser starts there itself.
- Jumping into the middle of a video needs a web server that supports "range requests". Apache and nginx (the website) and the desktop app do; Python's simple `http.server` does not.

## 3. Adding another Robotics tutorial

1. Put the video (`.mp4`, H.264) and pictures in `scratch-editor/packages/cublocks-gui/src/lib/libraries/decks/robotics/`. Run `ffmpeg -i in.mp4 -c copy -movflags +faststart out.mp4` so it starts playing quickly online. Tile pictures are 590 × 332 pixels.
2. In `scratch-editor/packages/cublocks-gui/src/lib/libraries/decks/index.jsx`, import the files and add a tutorial next to the others with `category: CATEGORIES.robotics`.
3. Each step: `{title: …, localVideo: video, start: 0}` or `{title: …, imageSrc: picture}`; a last step `{deckIds: ['id-1', 'id-2']}` offers the next tutorials. Every tutorial needs at least one step with a `title`, otherwise the desktop app hides it.

## 4. Files

| File | Change |
|------|--------|
| `scratch-editor/packages/cublocks-gui/src/lib/libraries/decks/robotics/led-blink-build.mp4` | **New.** Screen recording (from WhatsApp video, 2:03) |
| `scratch-editor/packages/cublocks-gui/src/lib/libraries/decks/robotics/led-blink-result.mp4` | **New.** The real LED blinking (8 s) |
| `scratch-editor/packages/cublocks-gui/src/lib/libraries/decks/robotics/*.jpg` | **New.** Tile pictures (connect, LED on, LED off, blink) and the "LED in the board" photo |
| `scratch-editor/packages/cublocks-gui/src/lib/libraries/decks/index.jsx` | The four Robotics tutorials and the `robotics` category |
| `scratch-editor/packages/cublocks-gui/src/components/cards/cards.jsx` and `card.css` | Video and picture steps from the app |
| `scratch-editor/packages/cublocks-gui/src/components/library/library.jsx` | "Robotics" group title |
| `scratch-editor/packages/cublocks-gui/src/containers/tips-library.jsx` | Robotics tutorial list shows only Robotics tutorials, no Scratch filter buttons |
| `scratch-editor/packages/cublocks-gui/src/containers/gui.jsx` | First-run tutorial is Connect your board (key `cublocks:firstRunTutorialShown:robotics-led-blink`) |
| `scratch-editor/packages/cublocks-gui/webpack.config.js` | `.mp4` files are bundled like pictures |

The card titles are in English for now (Swahili still to add).

---

# Rainbow Removed from the Libraries (December 21, 2026)

The **Rainbow** sprite is no longer in **Choose a Sprite**, and the Rainbow costume is no longer in **Choose a Costume**, in both Games & Animations and Robotics. Only the Rainbow entries were deleted; all other sprites and costumes are unchanged. Projects that already use the Rainbow still open, because its picture file stays in `static/assets/`.

| File | Change |
|------|--------|
| `scratch-editor/packages/scratch-gui/src/lib/libraries/sprites.json` | Rainbow sprite removed (339 → 338 sprites) |
| `scratch-editor/packages/scratch-gui/src/lib/libraries/costumes.json` | Rainbow costume removed (886 → 885 costumes) |
| `scratch-editor/packages/cublocks-gui/src/lib/libraries/sprites.json` | Rainbow sprite removed (339 → 338 sprites) |
| `scratch-editor/packages/cublocks-gui/src/lib/libraries/costumes.json` | Rainbow costume removed (886 → 885 costumes) |

---

# Telemetry Fixes (December 22, 2026)

Telemetry: the desktop app sends usage events (app opened/closed, project loaded/saved/created/uploaded) to `https://cublockstelemetry.thecubeafrica.com`, and the telemetry server (`telemetry-server/`) stores them and shows them on its password-protected dashboard (`/dashboard`).

## 1. What was wrong and what changed

| Problem | Fix |
|---------|-----|
| Events were sent before the user answered the "share usage data?" question | Events are sent **only after the user says yes**. Until they answer, events wait in the app (and are sent if they say yes). If they say no, nothing is recorded and waiting events are deleted. |
| Local times on the dashboard and in the CSV were 6 hours wrong for Tanzania (offset applied the wrong way, then shifted again by the server's time zone) | Local time = UTC − the user's offset, printed without the server's time zone. An event at 10:30 in Dar es Salaam now shows 10:30. |
| Anyone could POST anything; junk was stored and counted as users | The server stores only real Cublocks events (known event name, ID, time between 2024 and tomorrow), keeps only the fields Cublocks sends, cuts long text, and answers 400 to anything else. Junk already in the file is hidden from the dashboard. |
| "Project Uploaded" on the dashboard was always 0 (it only counted a Scratch website feature) | A successful **Upload** to the board in Robotics now counts as `project::upload` (with the number of lines of code). |
| The app retried refused events 7 times | A refused event (400) is dropped at once. |
| "Internet restored" fired on every second check | Fires only when going from offline to online. |
| `telemetry-server/server copy.js`: an old dashboard **without any password** | Deleted. Make sure the server runs `server.js`. |

## 2. Updating the telemetry server

On the telemetry server (where `server.js` runs):

1. Replace `server.js` with the new one. Keep `telemetry-events.jsonl` (the data). Delete `server copy.js` if it is there.
2. Restart it with a dashboard password (never put the password in the code; the repository is public):
   ```bash
   cd /path/to/telemetry-server
   DASHBOARD_PASS='a-long-secret' pm2 restart server --update-env
   # or the first time:
   DASHBOARD_PASS='a-long-secret' pm2 start server.js --name telemetry
   pm2 save
   ```
3. The old password `cublocks2025` was in the public repository: do not use it.

## 3. Checking that it works

From any computer:

```bash
curl -i https://cublockstelemetry.thecubeafrica.com/
```

It must answer `200` and `Telemetry server is online`. If curl reports a certificate error (for example "no alternative certificate subject name matches"), the HTTPS certificate does not cover `cublockstelemetry.thecubeafrica.com`, and **the desktop app cannot send anything**. Fix it on the server by issuing a certificate for that name (DirectAdmin: SSL Certificates → Let's Encrypt, include the subdomain; or `sudo certbot --nginx -d cublockstelemetry.thecubeafrica.com`).

In the desktop app (`npm start`), say yes to sharing usage data, open a project, and watch the terminal: `Telemetry: Sent event "app::open"` means it reached the server. `Failed to send` shows the reason (certificate, no internet, server down). Then open `https://cublockstelemetry.thecubeafrica.com/dashboard`.

## 4. Files

| File | Change |
|------|--------|
| `cublocks-desktop/src/main/telemetry/TelemetryClient.js` | Send only after "yes"; drop refused events; online check fix |
| `scratch-editor/packages/cublocks-gui/src/components/gui/gui.jsx` | Robotics Upload counts as `project::upload` |
| `telemetry-server/server.js` | Local time fix; only real Cublocks events are stored and shown |
| `telemetry-server/server copy.js` | **Deleted** (old dashboard without password) |

## 5. Moving the telemetry server to a VPS (December 22, 2026)

Step-by-step guide: **`telemetry-server/DEPLOY-VPS.md`** (Ubuntu VPS, Node.js 20, pm2, nginx, Let's Encrypt). The address stays `https://cublockstelemetry.thecubeafrica.com`, so installed desktop apps keep working.

| File | What it is |
|------|------------|
| `telemetry-server/DEPLOY-VPS.md` | **New.** The guide: prepare the VPS, copy the data, pm2, nginx, DNS, HTTPS, checks, switching DirectAdmin off, updates, backups |
| `telemetry-server/ecosystem.config.js` | **New.** pm2 settings; reads the password from `.env` (never committed) |
| `telemetry-server/env.example` | **New.** Template for `.env` |
| `telemetry-server/deploy/nginx-cublockstelemetry.conf` | **New.** nginx site (HTTPS is added by certbot) |
| `telemetry-server/deploy/merge-events.js` | **New.** Merges data files without duplicates (old DirectAdmin copy + VPS) |
| `telemetry-server/server.js` | `HOST` and `DATA_FILE` settings; on the VPS it listens only on 127.0.0.1 behind nginx |

## 6. Telemetry clean-up (December 22, 2026)

- **0 vulnerabilities** in the telemetry server (was 19): `pm2` was removed from its packages (it is installed on the VPS by itself, `npm install -g pm2`, and pulled in the vulnerable `basic-ftp` and `follow-redirects`), Express updated to 4.22.3, ejs to 3.1.10. 80 packages instead of 231. Tested: events, junk refusal, dashboard login, CSV export.
- The desktop app now says in its log why nothing is sent: `Telemetry: N event(s) waiting — the user has not yet agreed to share usage data`, `Telemetry: User agreed to share usage data` and `Telemetry: User said no to sharing usage data`.

Updating the VPS after pulling: `git pull`, `npm ci --omit=dev`, `pm2 restart cublocks-telemetry`.

| File | Change |
|------|--------|
| `telemetry-server/package.json` and `package-lock.json` | pm2 removed, express ^4.22.3, ejs ^3.1.10, Node ≥ 18 |
| `cublocks-desktop/src/main/telemetry/TelemetryClient.js` | Log lines for the user's answer and for events waiting |

## 7. New telemetry sign-in page and dashboard (December 22, 2026)

The telemetry portal (`https://cublockstelemetry.thecubeafrica.com`) has a new design, in the same layout as the ROCK3D staff portal, with Cublocks colours and logo.

**Sign-in page** (`/login`): Cublocks panel on the left (what the portal shows, "private by design"), and a Sign In form with show/hide password and "Remember me". It replaces the browser's grey sign-in box.

- After signing in the browser keeps a signed cookie (HttpOnly, SameSite=Lax, Secure over HTTPS): 12 hours, or 30 days with "Remember me". Changing `DASHBOARD_PASS` signs everybody out.
- 10 wrong passwords from one address in 15 minutes → blocked for the rest of that time.
- Signs out by itself after 30 minutes without activity. **Sign out** is in the menu under the name (top right).
- Scripts can still download the CSV with the username and password (`curl -u admin:PASSWORD https://…/export-csv`).

**Dashboard** (`/dashboard`): sidebar (Dashboard, Online now, Activity log, Projects & uploads, Retention, Computers & versions, Export CSV), greeting, number cards with coloured lines (events today, active users today, online now, users, events; app opens/closes, projects loaded, uploads to the board), events by type, daily active users chart, tables and charts for every section. Works on phones (menu button opens the sidebar). Refreshes every minute and keeps the scroll position. "Today" is counted in Tanzania time (`DASHBOARD_TZ`, default `Africa/Dar_es_Salaam`).

**Charts now actually show:** `public/chart.min.js` was the "module" build of Chart.js, which cannot be loaded with a normal `<script>` tag, so no chart had ever appeared. It is now the browser build of the same version (Chart.js 4.5.1).

| File | Change |
|------|--------|
| `telemetry-server/server.js` | Sign-in page, signed session cookie, guessing limit, sign-out; today's numbers; times in Tanzania time |
| `telemetry-server/views/login.ejs` | **New.** Sign-in page |
| `telemetry-server/views/dashboard.ejs` | Redesigned dashboard |
| `telemetry-server/public/portal.css` | **New.** Styles for both pages |
| `telemetry-server/public/cublocks-logo.svg` | **New.** Cublocks logo |
| `telemetry-server/public/chart.min.js` | Browser build of Chart.js 4.5.1 (was the module build) |

## 8. Approximate locations in telemetry (December 22, 2026)

The dashboard now shows roughly where Cublocks is used: **country, region and city**.

- When an event arrives, the server looks up the internet address it came from in an offline database (`geoip-lite`, nothing is sent to other websites) and saves only the country, region and city. **The internet address itself is never saved.**
- It is approximate: it shows where the internet provider places the connection, not the building. Often only the country is known ("City not known").
- New on the dashboard: a **Locations** section (users by country; cities and regions), a Location column in "Online now" and the activity log, and Country/Region/City columns in the CSV.
- Events from before this change have no location.
- Tanzanian region codes are shown as names (Geita, Dar es Salaam, …); other countries show the region code.
- The data-sharing message in the app (Games & Animations and Robotics) now says that the approximate location is collected.
- `geoip-lite` uses about 110 MB of disk and memory on the server. To switch locations off, put `LOCATIONS=off` in `telemetry-server/.env` and restart.
- nginx must pass the visitor's address to the server (`proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;`), otherwise every event looks like it came from the server itself and gets no location.

| File | Change |
|------|--------|
| `telemetry-server/server.js` | Location lookup on each event; Locations summary; Location in Online now, activity log and CSV |
| `telemetry-server/views/dashboard.ejs` | Locations section and columns |
| `telemetry-server/views/login.ejs` | Removed the "Forgot password?" note |
| `telemetry-server/package.json`, `package-lock.json` | Added `geoip-lite` |
| `scratch-editor/packages/scratch-gui/src/components/telemetry-modal/telemetry-modal.jsx` | Data-sharing message mentions approximate location |
| `scratch-editor/packages/cublocks-gui/src/components/telemetry-modal/telemetry-modal.jsx` | Same |

## 9. Automatic deploy of the telemetry server (December 22, 2026)

After a push to `cublocksDesktop`, the VPS updates itself within about a minute.

`telemetry-server/auto-deploy.sh` runs every minute (cron, user `thecube`). It:

1. Checks GitHub for new commits on `cublocksDesktop`.
2. If they don't touch `telemetry-server/`, it updates the files only, with no restart.
3. If they do, it pulls, runs `npm ci --omit=dev` when `package.json`/`package-lock.json` changed, restarts the pm2 app `cublocks-telemetry`, and checks that the server answers.
4. If the new version doesn't start within 30 seconds, it goes back to the previous version, restarts it, and does not try that broken version again. Push a fix and it continues.

Everything is written to `telemetry-server/auto-deploy.log` (not in git).

Set up once on the VPS:

```bash
cd /domains/cublockstelemetry.thecubeafrica.com && git pull
chmod +x telemetry-server/auto-deploy.sh
(crontab -l 2>/dev/null; echo "* * * * * /domains/cublockstelemetry.thecubeafrica.com/telemetry-server/auto-deploy.sh") | crontab -
```

- Check it: `tail -f /domains/cublockstelemetry.thecubeafrica.com/telemetry-server/auto-deploy.log`
- Stop it: `crontab -e` and delete the `auto-deploy.sh` line.
- Don't edit files on the VPS by hand: the update then stops with "local changes on the VPS". Run `git status` there to see them.

## 10. "Online now" that stays correct (December 22, 2026)

"Online now" used to count every computer whose last event in the past week was "app opened". The "app closed" event almost never arrived, because the app quit before sending it, and a computer that was switched off, crashed or lost its internet never sent one. So the number only ever went up.

Now:

- **The app sends a "still here" signal every 2 minutes** while it is open (`app::heartbeat`). It is only sent if the user agreed to share usage data, it isn't queued when offline, and the server doesn't save it; it only updates "Online now".
- **The app waits for "app closed" to be sent before quitting.** The window disappears straight away, and the app waits at most 8 seconds (2 seconds was too short over slower internet: each send opens a new secure connection). If it can't be sent, it is kept and sent next time. The log says how long it took, or why it failed.
- **The server counts a computer as online** only when its last open/close was "app opened" **and** it was heard from in the last 5 minutes (`ONLINE_MINUTES` in `.env` to change it). A closed app drops off at once; a switched-off computer within 5 minutes.
- **The dashboard updates "Online now" every 15 seconds** without reloading the page (`/dashboard/online`, signed in only), and shows when each computer was last heard from.
- After a server restart, computers heard from in the last 5 minutes are still counted.

Apps built before this change don't send "still here", so they count as online for only 5 minutes after their last event. Rebuild and install the app to fix that.

| File | Change |
|------|--------|
| `cublocks-desktop/src/main/telemetry/TelemetryClient.js` | `sendNow()`: send one event straight away, with a time limit |
| `cublocks-desktop/src/main/ScratchDesktopTelemetry.js` | "Still here" every 2 minutes; "app closed" sent directly, returns a promise |
| `cublocks-desktop/src/main/index.js` | Waits (max 8 s) for "app closed" before quitting, from Leave and from any other quit |
| `telemetry-server/server.js` | 5-minute online rule, "still here" not stored, `/dashboard/online` |
| `telemetry-server/views/dashboard.ejs` | Online now updates every 15 s; "Last heard" column |
| `telemetry-server/public/portal.css` | Hidden elements stay hidden |

## 11. Live dashboard (December 22, 2026)

The dashboard updates itself in the background every 15 seconds: all numbers, lists, tables and charts. The page doesn't reload, so it doesn't flash, the scroll position stays, and the chosen filters stay. The top bar shows **Live · updated 14:46:09** (green dot), or **No connection · retrying** (red dot) if the server can't be reached. It pauses while the browser tab is hidden and updates as soon as you come back. If the sign-in has ended, it goes to the sign-in page.

This replaces the full page reload every minute. Chart data is now in a JSON block that can't be broken by unusual computer names (`<` is escaped).

| File | Change |
|------|--------|
| `telemetry-server/views/dashboard.ejs` | Background update every 15 s; parts marked `data-live` and the charts are refreshed in place |
| `telemetry-server/public/portal.css` | "Live" status in the top bar |

## 12. Python-tab uploads counted on the dashboard (December 22, 2026)

"Uploads to the board" on the telemetry dashboard only counted the Upload button for blocks. Now these count too (Robotics, Python tab):

- **Upload to board** in "This computer" (copies a file from the computer to the board)
- **Save** / **Save as** to the MicroPython device

Each sends `project::upload` with the file name, `language: "python"` and the number of lines.

| File | Change |
|------|--------|
| `scratch-editor/packages/cublocks-gui/src/components/python-workspace/python-workspace.jsx` | New `onUploaded` prop, called after a successful upload or save to the board |
| `scratch-editor/packages/cublocks-gui/src/components/gui/gui.jsx` | Passes `onUploaded`, which sends `projectWasUploaded` |

## 13. Forced updates (December 23, 2026)

The desktop app (from **0.0.6**) checks for a new version when it starts, every 3 hours, and when the computer wakes up. It reads `https://cublockstelemetry.thecubeafrica.com/app/version`, which is the file **`telemetry-server/app-version.json`** in this repository (live a minute after a push, thanks to auto-deploy).

```json
{
  "latest": "0.0.7",
  "minimum": "0.0.7",
  "message": "",
  "page": "https://cublocks.thecubeafrica.com/",
  "downloads": {
    "win32":          { "url": "https://cublocks.thecubeafrica.com/Cublocks-0.0.7-Setup.exe", "sha256": "…" },
    "linux-deb":      { "url": "https://cublocks.thecubeafrica.com/cublocks-desktop_0.0.7_amd64.deb", "sha256": "…" },
    "linux-appimage": { "url": "https://cublocks.thecubeafrica.com/Cublocks-0.0.7.AppImage", "sha256": "…" },
    "darwin":         { "url": "https://cublocks.thecubeafrica.com/Cublocks-0.0.7.dmg", "sha256": "…" }
  }
}
```

- **Older than `minimum`**, when Cublocks starts: the app is blocked behind **Update required**. **Update now** downloads the right installer with a progress bar and installs it. The only other button is **Quit**.
  - Windows: runs the installer, which installs and starts the new version.
  - Linux AppImage: replaces the AppImage file and restarts.
  - Linux .deb and Mac: opens the installer (Ubuntu Software / disk image).
- **Older than `minimum`, found while the app is in use:** "Please update Cublocks" with **Update now** or **Later**, so nobody loses unsaved work. The next start is blocked.
- **Older than `latest` only:** "A new version is ready" with **Update now** or **Later**, once per version per session.
- **No internet or server down:** Cublocks keeps working (schools without internet are never locked out).
- `message` (optional) replaces the standard text, for example to say what's new.
- Installers are only downloaded over HTTPS from `cublocks.thecubeafrica.com` or `cublockstelemetry.thecubeafrica.com`. When `sha256` is filled in, a download that doesn't match is refused.
- If anything fails, the window offers **Open download page**.

### Releasing a new version

1. Raise `"version"` in `cublocks-desktop/package.json` (for example `0.0.7`) and build the installers.
2. Upload them to the website's main folder (same place as the current downloads), with the names above.
3. Get the checksums: `sha256sum Cublocks-0.0.7-Setup.exe cublocks-desktop_0.0.7_amd64.deb Cublocks-0.0.7.AppImage`
4. In `telemetry-server/app-version.json`, set `latest` (and `minimum`, to force it), the URLs and the `sha256` values. Push.

Upload the installers **before** pushing the JSON, otherwise "Update now" finds no file. To make an update optional, leave `minimum` at an older version.

This replaces the old `electron-updater` code, which only ran on Windows and Mac, used an update server that isn't set up, and always allowed "Later". Versions before 0.0.6 don't have this check. For those:

- **Windows 0.0.4/0.0.5:** still have the old updater, which reads `https://updates.cublocks.thecubeafrica.com/latest.yml`. Upload `latest.yml`, `Cublocks-0.0.6-Setup.exe` and `Cublocks-0.0.6-Setup.exe.blockmap` (all from `cublocks-desktop/dist/` after the Windows build) to that address. The old app then downloads the update by itself, asks "Restart now / Later", and installs it at the latest when it is closed.
- **Linux (and Mac) 0.0.4/0.0.5:** no update path; they have to install 0.0.6 by hand once.

| File | Change |
|------|--------|
| `cublocks-desktop/src/main/updates.js` | **New.** Checks the version file; update window; download, checksum, install |
| `cublocks-desktop/src/main/index.js` | Uses `updates.js` instead of the old updater |
| `cublocks-desktop/package.json` | Version 0.0.6 |
| `telemetry-server/app-version.json` | **New.** Latest and minimum version, downloads |
| `telemetry-server/server.js` | Serves it at `/app/version` |

## 14. Windows 0.0.6: blank sprite library, fixed in 0.0.7 (December 24, 2026)

On Windows, Cublocks 0.0.6 showed empty boxes in Choose a Sprite / Costume / Backdrop / Sound. The editors looked for their file loader (`chunks/fetch-worker.*.js`) at `/`, which on Windows became `C:\chunks\…` (`ERR_FILE_NOT_FOUND`), so no library picture loaded.

The fix (`publicPath: 'auto'` in `scratch-storage/webpack.config.js`, December 19) was in git, but the Windows build computer had never rebuilt **scratch-storage**. Its `dist/` isn't stored in git, so the editors were built with the old copy. The Linux build was fine.

**Always rebuild scratch-storage before the editors** when it has changed, on every build computer:

```bash
cd scratch-editor
npm run build -w packages/scratch-storage
npm run build -w packages/scratch-gui
npm run build -w packages/cublocks-gui
```

To check that the editors have the new scratch-storage: `grep -c "fetch worker failed" packages/scratch-gui/dist/scratch-gui.js` should print 1 or more.

0.0.7 is the same as 0.0.6 with this fixed. Windows computers with 0.0.6 are told to update by the forced-update check.

Developer tools are switched off in installed builds. To see errors anyway: start the app with `--remote-debugging-port=9222`, open `edge://inspect` (or `chrome://inspect`) and click **inspect** under the Cublocks page.

## 15. Website users on the telemetry dashboard (December 24, 2026)

People using Cublocks on the website (`https://cublocks.thecubeafrica.com`) now show on the dashboard, separately from the desktop app.

- **`telemetry-server/public/web-telemetry.js`**, served by the telemetry server at `https://cublockstelemetry.thecubeafrica.com/public/web-telemetry.js` (changes go live with a push, thanks to auto-deploy).
- **Asks first.** On the first page a visitor opens, a small box asks "Help us improve Cublocks" (English or Kiswahili), with the same wording as the app: what is counted, approximate location, no names. **Nothing is sent without "Yes, share".** The answer is remembered in the browser.
- **What it sends** (editor pages only; the splash page only asks): `app::open`, `app::close` (when the tab closes), `app::heartbeat` every 2 minutes (for Online now, not saved), and the editor's project events (`project::create/load/save/upload`). Each has `source: "web"` and `app: "games"` or `"robotics"`, a random ID per browser, the operating system, and version `web`.
- Sent as `text/plain` with `navigator.sendBeacon`, so it works cross-site without CORS and also while the tab closes. The server now accepts `text/plain` bodies.
- **Dashboard:** "Active users today", "Online now" and "Users (all time)" show how many are on the website. Online now and the activity log show "Website · Windows" etc. The CSV has a Source column.

**Set-up on the website** (DirectAdmin, main website folder): add this line just before `</body>` in `splash.html`, `GamesAnimations/index.html` and `Robotics/index.html`:

```html
<script defer src="https://cublockstelemetry.thecubeafrica.com/public/web-telemetry.js"></script>
```

**Project events from the web editors** need the editors rebuilt and deployed once more (section A4), because `src/playground/render-gui.jsx` (scratch-gui and cublocks-gui) now passes them to the script. Without that, opens, closes and Online now already work.

The desktop app is not affected (`render-gui.jsx` is only used by the website).
