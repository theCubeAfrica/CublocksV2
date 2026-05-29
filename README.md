# CublocksV2

## IDE for both Games & Animations Development as well as physical computing from 3+Age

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

- navigate to scratch-editor and run "npm install" then "npm run build"
- navigate to cublocks and run "npm install" then " npm start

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