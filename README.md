# CublocksV2

## IDE for both Games & Animations Development as well as physical computing from 3+Age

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
