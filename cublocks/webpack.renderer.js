const path = require("path");
const fsExtra = require("fs-extra");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const CopyWebpackPlugin = require("copy-webpack-plugin");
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
            // Future optimization: Split routes into separate chunks
            // app: './src/renderer/app.jsx',
            // robotics: './src/renderer/robotics.jsx'
        },
        context: path.resolve(__dirname),
        externals: ["source-map-support", "electron", "webpack"],
        output: {
            filename: "[name].js",
            assetModuleFilename: "static/assets/[name].[hash][ext]",
            chunkFilename: "[name].bundle.js",
            libraryTarget: "commonjs2",
            path: path.resolve(__dirname, "dist/renderer"),
        },
        module: {
            rules: [
                { test: /\.node$/, use: "node-loader" },
                { test: /\.(html)$/, use: { loader: "html-loader" } },
            ],
        },

        // ←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←
        // 3 LINES THAT KILL THE JSDOM ERROR
        resolve: {
            alias: {
                // Blockly’s Node-only file → pretend it doesn’t exist
                "blockly/core-node.js": false,
            },
            fallback: {
                // Any stray require("jsdom") → give it nothing
                jsdom: false,
            },
        },
        // ←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←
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
                    // 🚀 PERFORMANCE FIX: LinkWebdist disabled - saves 15.1MB bundle size
                    // Replaced heavy React Native Web app with lightweight native dialogs
                    // TODO: Re-enable with native Kotlin+Rust implementation in v2.1
                    // 
                    // {
                    //     from: path.join("src/renderer", "LinkWebdist"),
                    //     to: "LinkWebdist",
                    // },
                    // {
                    //     from: path.join("src/renderer/BLE", "devices.css"),
                    //     to: "LinkWebdist",
                    // },
                    // {
                    //     from: path.join("src/renderer/BLE", "devices.html"),
                    //     to: "LinkWebdist",
                    // },
                    // {
                    //     from: path.join("src/renderer/BLE", "devices.js"),
                    //     to: "LinkWebdist",
                    // },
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
                        from: path.join("src/renderer", "media"),
                        to: "media",
                        flatten: true,
                    },
                    {
                        from: path.join("src/renderer", "style"),
                        to: "style",
                        flatten: true,
                    },
                ],
            }),
        ],
    }
);
