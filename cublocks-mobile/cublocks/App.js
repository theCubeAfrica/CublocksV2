import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View, Text, Platform } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import * as ScreenOrientation from "expo-screen-orientation";
import StaticServer from "react-native-static-server";

let server = null;

export default function App() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    ScreenOrientation.lockAsync(
      ScreenOrientation.OrientationLock.LANDSCAPE
    );

    startServer();

    return () => {
      ScreenOrientation.unlockAsync();
      if (server) server.stop();
    };
  }, []);

  const startServer = async () => {
    try {
      /**
       * ANDROID:
       * Files are served directly from APK assets
       */
      const root =
        Platform.OS === "android"
          ? "file:///android_asset/assets/build"
          : "build"; // iOS fallback

      server = new StaticServer(8080, root, {
        localOnly: true,
      });

      await server.start();
      setReady(true);
    } catch (e) {
      console.error(e);
      setError(e.message);
    }
  };

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={{ color: "red" }}>{error}</Text>
      </View>
    );
  }

  if (!ready) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#ff9f1c" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <WebView
          source={{ uri: "http://127.0.0.1:8080/index.html" }}
          javaScriptEnabled
          domStorageEnabled
          allowFileAccess
          allowUniversalAccessFromFileURLs
          mixedContentMode="always"
          originWhitelist={["*"]}
          scrollEnabled={false}
          bounces={false}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  center: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
});
