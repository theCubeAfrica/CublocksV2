import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import * as ScreenOrientation from "expo-screen-orientation";
import * as FileSystem from "expo-file-system";
import * as Asset from "expo-asset";

// Increment this when you update web.zip
const WEB_VERSION = "1.0.0";

export default function App() {
  const [uri, setUri] = useState(null);

  useEffect(() => {
    ScreenOrientation.lockAsync(
      ScreenOrientation.OrientationLock.LANDSCAPE
    );

    prepareWebApp();

    return () => {
      ScreenOrientation.unlockAsync();
    };
  }, []);

  async function prepareWebApp() {
    try {
      const baseDir = FileSystem.documentDirectory + "web/";
      const versionFile = baseDir + "version.txt";
      const indexFile = baseDir + "index.html";

      // Ensure base directory exists
      await FileSystem.makeDirectoryAsync(baseDir, {
        intermediates: true,
      });

      // Check existing version
      let needsUpdate = true;
      const versionInfo = await FileSystem.getInfoAsync(versionFile);

      if (versionInfo.exists) {
        const existingVersion = await FileSystem.readAsStringAsync(versionFile);
        if (existingVersion === WEB_VERSION) {
          needsUpdate = false;
        }
      }

      // Extract web.zip only when needed
      if (needsUpdate) {
        // Clean old content
        await FileSystem.deleteAsync(baseDir, { idempotent: true });
        await FileSystem.makeDirectoryAsync(baseDir, {
          intermediates: true,
        });

        const zipAsset = Asset.fromModule(
          require("./assets/web.zip")
        );
        await zipAsset.downloadAsync();

        await FileSystem.unzipAsync(zipAsset.localUri, baseDir);
        await FileSystem.writeAsStringAsync(versionFile, WEB_VERSION);
      }

      setUri(indexFile);
    } catch (error) {
      console.error("Failed to prepare offline web app:", error);
    }
  }

  if (!uri) {
    return <ActivityIndicator size="large" />;
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
        <WebView
          source={{ uri }}
          javaScriptEnabled
          domStorageEnabled
          scrollEnabled={false}
          bounces={false}
          allowFileAccess
          allowFileAccessFromFileURLs
          allowUniversalAccessFromFileURLs
          originWhitelist={["*"]}
          injectedJavaScript={INJECTED_JS}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const INJECTED_JS = `
  (function () {
    let meta = document.querySelector('meta[name=viewport]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'viewport';
      document.head.appendChild(meta);
    }
    meta.content = 'width=device-width, height=device-height, initial-scale=1, maximum-scale=1, user-scalable=no';

    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    document.body.style.margin = '0';
    document.body.style.padding = '0';
    true;
  })();
`;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
