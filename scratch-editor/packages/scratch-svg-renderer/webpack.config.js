// const CopyWebpackPlugin = require('copy-webpack-plugin');
// const path = require('path');
// const ScratchWebpackConfigBuilder = require('scratch-webpack-configuration');

// const common = {
//     libraryName: 'scratch-svg-renderer',
//     rootPath: path.resolve(__dirname)
// };

// /**
//  * @type {import('webpack').Configuration}
//  */
// const nodeConfig = new ScratchWebpackConfigBuilder(common)
//     .setTarget('node')
//     .merge({
//         output: {
//             library: {
//                 name: 'ScratchSVGRenderer',
//                 type: 'umd'
//             }
//         }
//     })
//     .get();

// /**
//  * @type {import('webpack').Configuration}
//  */
// const webConfig = new ScratchWebpackConfigBuilder(common)
//     .setTarget('browserslist')
//     .merge({
//         output: {
//             library: {
//                 name: 'ScratchSVGRenderer',
//                 type: 'umd'
//             }
//         }
//     })
//     .get();

// /**
//  * @type {import('webpack').Configuration}
//  */
// const playgroundConfig = new ScratchWebpackConfigBuilder(common)
//     .setTarget('browserslist')
//     .merge({
//         devServer: {
//             contentBase: false,
//             port: process.env.PORT || 8576
//         },
//         output: {
//             path: path.resolve(__dirname, 'playground'),
//             library: {
//                 name: 'ScratchSVGRenderer',
//                 type: 'umd'
//             },
//             publicPath: '/'
//         }
//     })
//     .addPlugin(
//         new CopyWebpackPlugin({
//             patterns: [
//                 {
//                     from: 'src/playground'
//                 }
//             ]
//         })
//     )
//     .get();

// module.exports = [
//     nodeConfig,
//     webConfig,
//     playgroundConfig,
// ];

const CopyWebpackPlugin = require("copy-webpack-plugin");
const path = require("path");
const ScratchWebpackConfigBuilder = require("scratch-webpack-configuration");
const webpack = require("webpack");

const common = {
    libraryName: "scratch-svg-renderer",
    rootPath: path.resolve(__dirname),
};

// Common fixes to apply to ALL configs
const commonFixes = {
    // Tell webpack not to bundle the native canvas binary
    externals: {
        canvas: "commonjs canvas", // Keep it as a Node.js require() at runtime, don't bundle
    },
    // Alternative (if externals doesn't work): fallback + ignore
    resolve: {
        fallback: {
            canvas: false,
        },
    },
    plugins: [
        new webpack.IgnorePlugin({
            resourceRegExp: /^canvas$/,
            contextRegExp: /node_modules/,
        }),
    ],
};

/**
 * @type {import('webpack').Configuration}
 */
const nodeConfig = new ScratchWebpackConfigBuilder(common)
    .setTarget("node")
    .merge({
        output: {
            library: {
                name: "ScratchSVGRenderer",
                type: "umd",
            },
        },
        ...commonFixes, // Apply fixes here too
    })
    .get();

/**
 * @type {import('webpack').Configuration}
 */
const webConfig = new ScratchWebpackConfigBuilder(common)
    .setTarget("browserslist")
    .merge({
        output: {
            library: {
                name: "ScratchSVGRenderer",
                type: "umd",
            },
        },
        ...commonFixes,
    })
    .get();

/**
 * @type {import('webpack').Configuration}
 */
const playgroundConfig = new ScratchWebpackConfigBuilder(common)
    .setTarget("browserslist")
    .merge({
        devServer: {
            contentBase: false,
            port: process.env.PORT || 8576,
        },
        output: {
            path: path.resolve(__dirname, "playground"),
            library: {
                name: "ScratchSVGRenderer",
                type: "umd",
            },
            publicPath: "/",
        },
        ...commonFixes,
    })
    .addPlugin(
        new CopyWebpackPlugin({
            patterns: [
                {
                    from: "src/playground",
                },
            ],
        }),
    )
    .get();

module.exports = [nodeConfig, webConfig, playgroundConfig];
