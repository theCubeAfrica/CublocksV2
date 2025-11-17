const path = require('path');
const webpack = require('webpack');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const ScratchWebpackConfigBuilder = require('scratch-webpack-configuration');

//
// Base Configuration
//
const baseConfig = new ScratchWebpackConfigBuilder({
    rootPath: path.resolve(__dirname)
})
    .enableDevServer(process.env.PORT || 8361)
    .merge({
        resolve: {
            fallback: {
                // Existing fallback
                Buffer: require.resolve('buffer/'),

                // Added fallbacks to remove jsdom/ws warnings
                bufferutil: false,
                'utf-8-validate': false,
                canvas: false
            }
        },
        plugins: [
            // Ignore optional Node-only modules used by jsdom/ws
            new webpack.IgnorePlugin({
                resourceRegExp: /^(bufferutil|utf-8-validate|canvas)$/
            })
        ]
    });

//
// Web (browser) bundle
//
const webConfig = baseConfig.clone()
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

//
// Playground Demo bundle
//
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

//
// Node bundle
//
const nodeConfig = baseConfig.clone()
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

//
// Export all three configs
//
module.exports = [
    playgroundConfig.get(),
    webConfig.get(),
    nodeConfig.get()
];
