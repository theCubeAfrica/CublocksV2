const path = require('path');
const fs = require('fs');

const CopyWebpackPlugin = require('copy-webpack-plugin');

const ScratchWebpackConfigBuilder = require('scratch-webpack-configuration');

const common = {
    libraryName: 'scratch-vm',
    rootPath: path.resolve(__dirname)
};

const nodeBuilder = new ScratchWebpackConfigBuilder(common)
    .setTarget('node')
    .merge({
        entry: {
            'extension-worker': path.join(__dirname, 'src/extension-support/extension-worker.js')
        },
        output: {
            library: {
                name: 'VirtualMachine'
            }
        }
    });

const webBuilder = new ScratchWebpackConfigBuilder(common)
    .setTarget('browserslist')
    .merge({
        entry: {
            'extension-worker': path.join(__dirname, 'src/extension-support/extension-worker.js')
        },
        resolve: {
            fallback: {
                Buffer: require.resolve('buffer/')
            }
        },
        output: {
            library: {
                name: 'VirtualMachine'
            }
        }
    })
    .addModuleRule({
        test: require.resolve('./src/index.js'),
        loader: 'expose-loader',
        options: {
            exposes: 'VirtualMachine'
        }
    });

/**
 * Helper to locate scratch-blocks/media robustly in a monorepo/hoisted setup.
 * - First try require.resolve('scratch-blocks/package.json') then use its dirname + '/media'
 * - Then try a couple of plausible relative locations
 * - If nothing found, return null
 */
function findScratchBlocksMedia() {
    try {
        const pkg = require.resolve('scratch-blocks/package.json');
        const mediaPath = path.join(path.dirname(pkg), 'media');
        if (fs.existsSync(mediaPath)) return mediaPath;
    } catch (e) {
        // ignore, fall back to relative checks
    }

    const candidates = [
        path.resolve(__dirname, '../../node_modules/scratch-blocks/media'), // scratch-editor/node_modules
        path.resolve(__dirname, '../../../node_modules/scratch-blocks/media'), // repo root node_modules
        path.resolve(__dirname, '../../../../node_modules/scratch-blocks/media') // deeper fallback
    ];

    for (const c of candidates) {
        if (fs.existsSync(c)) return c;
    }

    return null;
}

const scratchBlocksMedia = findScratchBlocksMedia();

const playgroundBuilder = webBuilder
    .clone()
    .merge({
        devServer: {
            contentBase: false,
            host: '0.0.0.0',
            port: process.env.PORT || 8073
        },
        performance: {
            hints: false
        },
        entry: {
            'benchmark': './src/playground/benchmark',
            'video-sensing-extension-debug':
                './src/extensions/scratch3_video_sensing/debug',
            'extension-worker': path.join(
                __dirname,
                'src/extension-support/extension-worker.js'
            )
        },
        output: {
            path: path.resolve(__dirname, 'playground'),
            library: {
                name: 'VirtualMachine'
            }
        }
    })
    .addModuleRule({
        test: require.resolve('stats.js/build/stats.min.js'),
        loader: 'script-loader'
    })
    .addModuleRule({
        test: require.resolve(
            './src/extensions/scratch3_video_sensing/debug.js'
        ),
        loader: 'expose-loader',
        options: {
            exposes: 'Scratch3VideoSensingDebug'
        }
    })
    .addModuleRule({
        test: require.resolve('scratch-blocks/dist/vertical.js'),
        loader: 'expose-loader',
        options: {
            exposes: 'Blockly'
        }
    })
    .addModuleRule({
        test: require.resolve('scratch-audio/src/index.js'),
        loader: 'expose-loader',
        options: {
            exposes: 'AudioEngine'
        }
    })
    .addModuleRule({
        test: require.resolve('scratch-storage'),
        loader: 'expose-loader',
        options: {
            exposes: 'ScratchStorage ScratchStorage'
        }
    })
    .addModuleRule({
        test: require.resolve('@scratch/scratch-render'),
        loader: 'expose-loader',
        options: {
            exposes: 'ScratchRender'
        }
    })
    .addPlugin(
        new CopyWebpackPlugin({
            patterns: [
                // scratch-blocks media: use resolved path when available, otherwise fall back
                scratchBlocksMedia
                    ? { from: scratchBlocksMedia, to: 'media' }
                    : { from: path.resolve(__dirname, '../../node_modules/scratch-blocks/media'), to: 'media', noErrorOnMissing: true },

                {
                    from: '../../node_modules/scratch-storage/dist/web',
                    noErrorOnMissing: true
                },
                {
                    from: '../../node_modules/@scratch/scratch-render/dist/web',
                    noErrorOnMissing: true
                },
                {
                    from: '../../node_modules/@scratch/scratch-svg-renderer/dist/web',
                    noErrorOnMissing: true
                },
                {
                    from: 'src/playground'
                }
            ]
        })
    );

module.exports = [
    nodeBuilder.get(),
    webBuilder.get(),
    playgroundBuilder.get()
];