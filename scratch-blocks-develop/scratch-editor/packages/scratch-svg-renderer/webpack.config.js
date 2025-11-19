const CopyWebpackPlugin = require('copy-webpack-plugin');
const path = require('path');
const webpack = require('webpack');
const ScratchWebpackConfigBuilder = require('scratch-webpack-configuration');

//
// Shared settings used by all builds
//
const common = {
    libraryName: 'scratch-svg-renderer',
    rootPath: path.resolve(__dirname)
};

//
// Patch: add fallback + ignore plugin here, so ALL configs inherit it
//
function applyWarningFix(builder) {
    return builder.merge({
        resolve: {
            fallback: {
                bufferutil: false,
                'utf-8-validate': false,
                canvas: false
            }
        },
        plugins: [
            new webpack.IgnorePlugin({
                resourceRegExp: /^(bufferutil|utf-8-validate|canvas)$/
            })
        ]
    });
}

/**
 * Node build
 */
const nodeConfig = applyWarningFix(
    new ScratchWebpackConfigBuilder(common)
        .setTarget('node')
        .merge({
            output: {
                library: {
                    name: 'ScratchSVGRenderer',
                    type: 'umd'
                }
            }
        })
).get();

/**
 * Browser build
 */
const webConfig = applyWarningFix(
    new ScratchWebpackConfigBuilder(common)
        .setTarget('browserslist')
        .merge({
            output: {
                library: {
                    name: 'ScratchSVGRenderer',
                    type: 'umd'
                }
            }
        })
).get();

/**
 * Playground build
 */
const playgroundConfig = applyWarningFix(
    new ScratchWebpackConfigBuilder(common)
        .setTarget('browserslist')
        .merge({
            devServer: {
                contentBase: false,
                port: process.env.PORT || 8576
            },
            output: {
                path: path.resolve(__dirname, 'playground'),
                library: {
                    name: 'ScratchSVGRenderer',
                    type: 'umd'
                },
                publicPath: '/'
            }
        })
        .addPlugin(
            new CopyWebpackPlugin({
                patterns: [
                    {
                        from: 'src/playground'
                    }
                ]
            })
        )
).get();

module.exports = [
    nodeConfig,
    webConfig,
    playgroundConfig
];
