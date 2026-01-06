# MobileApp-IoT

The Mobile app for controlling IoT devices

# Setting up the Project using expo

- npx create-expo-app --template

- use arrow to select Blank(Bare) tamplate

- Give the app a name

## install ble library

- npx expo install react-native-ble-plx

# Set up expo development client

## install dev client

- npx expo install expo-dev-client

## install eas

-npm install -g eas-cli

## build dev client

- eas init

- then select expo account to build the project
-

# react navigation stack installation

- npx expo install @react-navigation/native react-native-screens react-native-safe-area-context react-native-gesture-handler react-native-reanimated react-native-vector-icons

- npx expo install @react-navigation/bottom-tabs
- npx expo install @react-navigation/drawer
- npx expo install @react-navigation/stack
- npx expo install react-native-orientation-locker
- npm install react-native-gesture-handler

- npx expo install @react-native-community/slider

# Build final App

## Development Build (for testing)

- eas build -p android --profile development

## Internal Testing Build

- eas build -p android --profile preview

## Production Build (for Google Play)

- eas build -p android --profile production

## for IOS replace "android" with "ios" on Commands above

### Android builds are easier: No Mac needed, just run the command.

- iOS builds require a Mac: If you don’t have one, use EAS Build Cloud.

- Always test your app before submitting using:

  Android: Install the APK.

  iOS: Use TestFlight.

  ## to build asset

  - in app.json inside Expo add assetBundlePatterns["**/*"]

  ## To control keyboard hiding the enter command input

  -add in return behavior={Platform.OS === "ios" ? "padding" : "height"}
  keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}

after making any changes on icon you have to run
-npx prebuild

- in app.json inside Expo add "assetBundlePatterns":["**/*"]

after making any changes on icon you have to run

- npx expo prebuild

## export/build web app

- npx expo export

## Steps to Enable Web Bluetooth in Edge or chrome on Linux/windows

### Open Microsoft Edge:

- Launch Edge on your Linux system.

### Access Experimental Flags:

- In the address bar, type edge://flags/ and press Enter. This opens the Edge Experiments page, similar to chrome://flags in Chrome.

### Enable Experimental Web Platform Features:

- In the search bar at the top of the edge://flags page, type Experimental Web Platform features.
  You’ll see a flag named "Experimental Web Platform features".
  Change its setting from Default to Enabled using the dropdown menu.
  This flag enables Web Bluetooth and other experimental APIs.

## build local

- eas build --profile development --platform android --local
- eas build --profile production --platform android --local
# gradle.properties
# Project-wide Gradle settings

org.gradle.jvmargs=-Xmx4096m -XX:MaxMetaspaceSize=1024m -Dfile.encoding=UTF-8
org.gradle.parallel=false

android.useAndroidX=true
android.enablePngCrunchInReleaseBuilds=true

reactNativeArchitectures=arm64-v8a

newArchEnabled=true
hermesEnabled=true
edgeToEdgeEnabled=true

expo.gif.enabled=true
expo.webp.enabled=true
expo.webp.animated=false

EX_DEV_CLIENT_NETWORK_INSPECTOR=true
expo.useLegacyPackaging=false
expo.edgeToEdgeEnabled=true
