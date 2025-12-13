const path = require('path');
const webpack = require('webpack');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const ScratchWebpackConfigBuilder = require('scratch-webpack-configuration');

const baseConfig = new ScratchWebpackConfigBuilder({
    rootPath: path.resolve(__dirname)
})
    .enableDevServer(process.env.PORT || 8361)
    .merge({
        resolve: {
            alias: {
                // Force browser-safe DOMPurify, prevents jsdom → canvas
                'isomorphic-dompurify': 'dompurify'
            },
            fallback: {
                Buffer: require.resolve('buffer/'),
                canvas: false,
                fs: false,
                path: false,
                stream: false
            }
        },
        module: {
            rules: [
                // Safety net: prevent native .node binaries from breaking browser builds
                {
                    test: /\.node$/,
                    loader: 'node-loader'
                }
            ]
        }
    })
    // Extra hard block for browser builds
    .addPlugin(
        new webpack.IgnorePlugin({
            resourceRegExp: /^canvas$/
        })
    );

const webConfig = baseConfig
    .clone()
    .setTarget('browserslist')
    .merge({
        entry: {
            'scratch-render': path.join(__dirname, 'src/index.js'),
            'scratch-render.min': path.join(__dirname, 'src/index.js')
        },
        output: {
            library: {
                name: 'ScratchRender'
            }
        }
    });

const playgroundConfig = baseConfig
    .clone()
    .setTarget('browserslist')
    .merge({
        entry: {
            playground: path.join(__dirname, 'src/playground/playground.js'),
            queryPlayground: path.join(
                __dirname,
                'src/playground/queryPlayground.js'
            )
        },
        output: {
            path: path.resolve('playground')
        }
    })
    .addPlugin(
        new CopyWebpackPlugin({
            patterns: [
                {
                    context: 'src/playground',
                    from: '*.+(html|css)'
                }
            ]
        })
    );

const nodeConfig = baseConfig
    .clone()
    .setTarget('node')
    .merge({
        entry: {
            'scratch-render': path.join(__dirname, 'src/index.js')
        },
        output: {
            library: {
                name: 'ScratchRender',
                type: 'commonjs2'
            }
        },
        externals: {
            '!ify-loader!grapheme-breaker': 'grapheme-breaker',
            '!ify-loader!linebreak': 'linebreak',
            'hull.js': true,
            'scratch-svg-renderer': true,
            'twgl.js': true,
            'xml-escape': true
        }
    });

module.exports = [
    // Playground
    playgroundConfig.get(),

    // Web-compatible
    webConfig.get(),

    // Node-compatible
    nodeConfig.get()
];
