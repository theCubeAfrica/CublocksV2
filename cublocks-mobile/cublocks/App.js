import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import * as ScreenOrientation from "expo-screen-orientation";
import { Asset } from "expo-asset";

export default function App() {
  const [uri, setUri] = useState(null);

  useEffect(() => {
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);

    loadLocalHtml();

    return () => {
      ScreenOrientation.unlockAsync();
    };
  }, []);

  async function loadLocalHtml() {
    try {
      // Load bundled index.html
      const asset = Asset.fromModule(require("./assets/web/build/index.html"));
      await asset.downloadAsync();

      setUri(asset.localUri);
    } catch (error) {
      console.error("Failed to load local web app:", error);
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
          originWhitelist={["*"]}
          javaScriptEnabled
          domStorageEnabled
          scrollEnabled={false}
          bounces={false}
          allowFileAccess
          allowFileAccessFromFileURLs
          allowUniversalAccessFromFileURLs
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
    meta.content =
      'width=device-width, height=device-height, initial-scale=1, maximum-scale=1, user-scalable=no';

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
