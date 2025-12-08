/**
 * Centralized configuration for Cublocks
 * All magic numbers and hardcoded values go here
 */
require('dotenv').config();

module.exports = {
    serial: {
        operationTimeout: parseInt(process.env.SERIAL_TIMEOUT) || 20000,     // 20 seconds
        connectTimeout: parseInt(process.env.CONNECT_TIMEOUT) || 5000,        // 5 seconds
        baudRate: parseInt(process.env.SERIAL_BAUDRATE) || 115200,
        autoReconnect: process.env.SERIAL_AUTO_RECONNECT !== 'false',
        replResetDelay: 150,  // ms to wait after stop before get_prompt
    },
    app: {
        port: parseInt(process.env.APP_PORT) || 8601,
        autosaveInterval: parseInt(process.env.AUTOSAVE_INTERVAL) || 30000,     // 30 seconds
        autosaveMaxAge: 3600000,  // 1 hour
        maxRecentProjects: parseInt(process.env.MAX_RECENT_PROJECTS) || 10,
    },
    gpu: {
        numRasterThreads: parseInt(process.env.GPU_NUM_RASTER_THREADS) || 2,
        maxActiveWebGLContexts: parseInt(process.env.GPU_MAX_WEBGL_CONTEXTS) || 2,
    },
    logging: {
        level: process.env.LOG_LEVEL || 'info',
        fileLogging: process.env.LOG_TO_FILE === 'true',
    },
    blockly: {
        codeGenerationDebounce: 100,  // ms to wait before generating code
        codeUpdateDelay: 150,  // ms to show "updating" indicator
    },
    editor: {
        defaultTheme: 'monokai',
        defaultFontSize: 14,
    },
    communication: {
        uartBaudrate: parseInt(process.env.DEFAULT_UART_BAUDRATE) || 115200,
        dfBaudrate: parseInt(process.env.DEFAULT_DF_BAUDRATE) || 9600,
    },
    network: {
        localhost: '127.0.0.1',
    }
};

