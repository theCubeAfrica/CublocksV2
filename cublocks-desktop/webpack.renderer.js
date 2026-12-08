const path = require("path");
const fsExtra = require("fs-extra");

const HtmlWebpackPlugin = require("html-webpack-plugin");
const CopyWebpackPlugin = require("copy-webpack-plugin");
const TerserPlugin = require("terser-webpack-plugin"); // ← Added

const makeConfig = require("./webpack.makeConfig.js");

const getModulePath = (moduleName) =>
    path.dirname(require.resolve(`${moduleName}`));

const generateIndexFile = (template) => {
    let html = template;

    html = html.replace(
        "</head>",
        '<script>require("source-map-support/source-map-support.js").install()</script></head>'
    );

    const filePath = path.join("dist", ".renderer-index-template.html");
    fsExtra.outputFileSync(filePath, html);
    return `!!html-loader?minimize=false&attributes=false!${filePath}`;
};

const template = fsExtra.readFileSync("src/renderer/index.html", {
    encoding: "utf8",
});

module.exports = makeConfig(
    {
        target: "electron-renderer",
        entry: {
            renderer: "./src/renderer/index.js",
        },
        context: path.resolve(__dirname),
        externals: {
            "source-map-support": "commonjs source-map-support",
            electron: "commonjs electron",
            webpack: "commonjs webpack",

            // ⛔ Prevent ML libraries from ever entering the renderer bundle
            "@tensorflow/tfjs": "commonjs @tensorflow/tfjs",
            "@tensorflow/tfjs-node": "commonjs @tensorflow/tfjs-node",
            "@tensorflow/tfjs-backend-webgl":
                "commonjs @tensorflow/tfjs-backend-webgl",
            "@tensorflow/tfjs-backend-cpu":
                "commonjs @tensorflow/tfjs-backend-cpu",
            "@tensorflow/tfjs-backend-wasm":
                "commonjs @tensorflow/tfjs-backend-wasm",
            "@tensorflow/tfjs-converter": "commonjs @tensorflow/tfjs-converter",
            "@tensorflow/tfjs-core": "commonjs @tensorflow/tfjs-core",

            ml5: "commonjs ml5",
        },

        output: {
            filename: "[name].js",
            assetModuleFilename: "static/assets/[name].[hash][ext]",
            chunkFilename: "[name].bundle.js",
            libraryTarget: "commonjs2",
            path: path.resolve(__dirname, "dist/renderer"),
        },
        module: {
            rules: [
                {
                    test: /\.node$/,
                    use: "node-loader",
                },
                {
                    test: /\.(html)$/,
                    use: { loader: "html-loader" },
                },
            ],
        },

        // ADD THIS ENTIRE BLOCK — THIS FIXES YOUR jsdom ERROR
        resolve: {
            alias: {
                "blockly/core-node": "blockly/blockly",
            },
            fallback: {
                jsdom: false,
                fs: false,
                path: false,
                os: false,
                crypto: false,
                stream: false,
                http: false,
                https: false,
                zlib: false,
            },
        },
        // END OF FIX

        // END OF FIX

        // ← NEW: Override minimizer to disable parallel Terser workers
        optimization: {
            minimizer: [
                new TerserPlugin({
                    parallel: false, // Disables multi-worker minification → much lower memory usage
                    // parallel: 2,   // Uncomment and adjust if you want limited parallelism instead
                }),
            ],
        },
        // ← END NEW
    },
    {
        name: "renderer",
        useReact: true,
        disableDefaultRulesForExtensions: [
            "js",
            "jsx",
            "css",
            "svg",
            "png",
            "wav",
            "gif",
            "jpg",
            "ttf",
        ],
        babelPaths: [
            path.resolve(__dirname, "src", "renderer"),
            /node_modules[\\/]+@scratch[\\/]+[^\\/]+[\\/]+src/,
            /node_modules[\\/]+pify/,
            /node_modules[\\/]+@vernier[\\/]+godirect/,
        ],
        plugins: [
            new HtmlWebpackPlugin({
                filename: "index.html",
                template: generateIndexFile(template),
                minify: false,
            }),
            new CopyWebpackPlugin({
                patterns: [
                    {
                        from: path.join(
                            getModulePath("@scratch/scratch-gui"),
                            "static"
                        ),
                        to: "static",
                    },
                    {
                        from: path.join(
                            getModulePath("@cublocks/cublocks-gui"),
                            "static/assets"
                        ),
                        to: "static/assets",
                    },
                    {
                        // Sprite, costume, backdrop and sound library files
                        // (named <md5>.<ext>). They live in the scratch-gui
                        // package's own static/assets folder, not in dist/, so
                        // without this the library thumbnails were blank and
                        // chosen sprites showed "?" in the desktop app.
                        from: path.join(
                            getModulePath("@scratch/scratch-gui"),
                            "..",
                            "static",
                            "assets"
                        ),
                        to: "static/assets",
                        noErrorOnMissing: true,
                    },
                    {
                        from: "extension-worker.{js,js.map}",
                        context: getModulePath("@scratch/scratch-gui"),
                    },
                    {
                        from: path.join(
                            getModulePath("@scratch/scratch-gui"),
                            "libraries"
                        ),
                        to: "static/libraries",
                        flatten: true,
                    },
                    {
                        from: path.join(
                            getModulePath("@scratch/scratch-gui"),
                            "chunks"
                        ),
                        to: "chunks",
                    },
                    {
                        from: path.join("src/renderer", "style"),
                        to: "style",
                        flatten: true,
                    },
                    {
                        from: path.join("src/renderer", "about.html"),
                        to: ".",
                        flatten: true,
                    },
                    {
                        from: path.join("src/renderer", "privacy-sw.html"),
                        to: ".",
                        flatten: true,
                    },
                    {
                        from: path.join("src/renderer", "privacy-en.html"),
                        to: ".",
                        flatten: true,
                    },
                    {
                        from: path.join("src/icon", "cubeicon.svg"),
                        to: "static/assets",
                        flatten: true,
                    },
                    {
                        from: path.join("src/renderer", "LinkWebdist"),
                        to: "LinkWebdist",
                    },
                    {
                        from: path.join("src/renderer", "esp32core"),
                        to: "esp32core",
                    },
                    {
                        from: path.join("src/renderer", "firmware"),
                        to: "firmware",
                    },
                    {
                        from: path.join("src/renderer/BLE", "devices.css"),
                        to: "LinkWebdist",
                    },
                    {
                        from: path.join("src/renderer/BLE", "devices.html"),
                        to: "LinkWebdist",
                    },
                    {
                        from: path.join("src/renderer/BLE", "devices.js"),
                        to: "LinkWebdist",
                    },
                ],
            }),
        ],
    }
);
