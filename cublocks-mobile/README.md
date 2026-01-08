# Create a simple web app (example)

mkdir my-capacitor-app
cd my-capacitor-app
npm init -y

# Install Capacitor

npm install @capacitor/core @capacitor/cli
npx cap init

# Configure Capacitor

import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
appId: 'com.mitzkits.app',
appName: 'MITzKITS',
webDir: 'dist', // or build
bundledWebRuntime: false
};

export default config;

# Add Android Platform

npm install @capacitor/android
npx cap add android

# Sync Web Code to Android , Every time you change web code:

npx cap sync

# Open in Android Studio
npx cap open android

# Quick Sanity Check
npx cap doctor


## Expected:
Config file: capacitor.config.ts
Java: 17.x.x
Android: added

# cleaning after editing build.gradle
cd android
./gradlew clean
cd ..

