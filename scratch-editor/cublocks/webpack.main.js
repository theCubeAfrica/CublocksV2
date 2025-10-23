// webpack.main.config.js
const path = require("path");
const makeConfig = require("./webpack.makeConfig.js");

module.exports = makeConfig(
    {
        target: "electron-main",
        context: path.resolve(__dirname),

        entry: {
            main: "./src/main/index.js",
        },

        // ✅ Externals: use an OBJECT (or an object inside an array) — not tuples.
        // This prevents webpack from bundling native serialport code into main,
        // so Node/Electron can require the compiled .node at runtime.
        externals: [
            {
                serialport: "commonjs2 serialport",
                "@serialport/bindings-cpp":
                    "commonjs2 @serialport/bindings-cpp",
                "@serialport/bindings-interface":
                    "commonjs2 @serialport/bindings-interface",
            },
            // These can remain simple strings (default commonjs) if you want them external too:
            "source-map-support",
            "electron",
            "webpack",
            "webpack/hot/log-apply-result",
            "electron-webpack/out/electron-main-hmr/HmrClient",
            "source-map-support/source-map-support.js",
        ],

        output: {
            filename: "[name].js",
            chunkFilename: "[name].bundle.js",
            assetModuleFilename: "static/assets/[name].[hash][ext]",
            libraryTarget: "commonjs2",
            path: path.resolve(__dirname, "dist/main"),
        },

        module: { rules: [] },

        // ✅ Needed so __dirname/__filename behave like Node at runtime
        node: { __dirname: false, __filename: false },
    },
    {
        name: "main",
        useReact: false,
        disableDefaultRulesForExtensions: ["js"],
        babelPaths: [path.resolve(__dirname, "src", "main")],
    }
);
