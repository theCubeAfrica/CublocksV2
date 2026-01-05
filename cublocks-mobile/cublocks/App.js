// import { useEffect } from "react";
// import { StyleSheet } from "react-native";
// import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
// import { WebView } from "react-native-webview";
// import * as ScreenOrientation from "expo-screen-orientation";

// export default function App() {
//   useEffect(() => {
//     ScreenOrientation.lockAsync(
//       ScreenOrientation.OrientationLock.LANDSCAPE
//     );

//     return () => {
//       ScreenOrientation.unlockAsync();
//     };
//   }, []);

//   return (
//     <SafeAreaProvider>
//       <SafeAreaView style={{ flex: 1 }} edges={["top", "left", "right"]}>
//         <WebView
//           source={{ uri: "https://cublocksweb.thecubeafrica.com/GamesAnimations/" }}
//         />
//       </SafeAreaView>
//     </SafeAreaProvider>
//   );
// }



// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//   },
// });

import { useEffect, useRef } from "react";
import { StyleSheet } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import * as ScreenOrientation from "expo-screen-orientation";

export default function App() {
  const webViewRef = useRef(null);

  useEffect(() => {
    ScreenOrientation.lockAsync(
      ScreenOrientation.OrientationLock.LANDSCAPE
    );

    return () => {
      ScreenOrientation.unlockAsync();
    };
  }, []);

  const injectedJS = `
    (function () {
      // Force viewport scaling
      let meta = document.querySelector('meta[name=viewport]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'viewport';
        document.head.appendChild(meta);
      }
      meta.content = 'width=device-width, height=device-height, initial-scale=1, maximum-scale=1, user-scalable=no';

      // Disable scrolling
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      document.body.style.margin = '0';
      document.body.style.padding = '0';

      true;
    })();
  `;

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
        <WebView
          ref={webViewRef}
          source={{ uri: "https://cublocksweb.thecubeafrica.com/GamesAnimations/" }}
          javaScriptEnabled
          domStorageEnabled
          scrollEnabled={false}
          bounces={false}
          showsVerticalScrollIndicator={false}
          showsHorizontalScrollIndicator={false}
          injectedJavaScript={injectedJS}
          scalesPageToFit={true}          // Android
          setBuiltInZoomControls={false}  // Android
          setDisplayZoomControls={false}  // Android
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
