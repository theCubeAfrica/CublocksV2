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
