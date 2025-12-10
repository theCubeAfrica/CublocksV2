require('dotenv').config();

module.exports = {
    serial: {
        operationTimeout: parseInt(process.env.SERIAL_TIMEOUT) || 20000, 
        connectTimeout: parseInt(process.env.CONNECT_TIMEOUT) || 5000, 
        baudRate: parseInt(process.env.SERIAL_BAUDRATE) || 115200,
        autoReconnect: process.env.SERIAL_AUTO_RECONNECT !== 'false',
        replResetDelay: 150,
    },
    app: {
        port: parseInt(process.env.APP_PORT) || 8601,
        autosaveInterval: parseInt(process.env.AUTOSAVE_INTERVAL) || 30000,
        autosaveMaxAge: 3600000,  // 1 hour
        maxRecentProjects: parseInt(process.env.MAX_RECENT_PROJECTS) || 10,
    },
    gpu: {
        numRasterThreads: parseInt(process.env.GPU_NUM_RASTER_THREADS) || 2,
        maxActiveWebGLContexts: parseInt(process.env.GPU_MAX_WEBGL_CONTEXTS) || 2,
    },
    logging: {
        level: process.env.LOG_LEVEL || 'info',
        fileLogging: process.env.LOG_TO_FILE !== 'false',
    },
    blockly: {
        codeGenerationDebounce: parseInt(process.env.BLOCKLY_CODE_GENERATION_DEBOUNCE) || 100,
        codeUpdateDelay: parseInt(process.env.BLOCKLY_CODE_UPDATE_DELAY) || 150,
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
    },
    production: {
        nodeEnv: process.env.NODE_ENV
    }
};

