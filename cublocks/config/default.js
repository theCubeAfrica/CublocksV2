require('dotenv').config();

module.exports = {
    serial: {
        operationTimeout: parseInt(process.env.SERIAL_TIMEOUT), 
        connectTimeout: parseInt(process.env.CONNECT_TIMEOUT), 
        baudRate: parseInt(process.env.SERIAL_BAUDRATE),
        autoReconnect: process.env.SERIAL_AUTO_RECONNECT !== 'false',
        replResetDelay: 150,
    },
    app: {
        port: parseInt(process.env.APP_PORT),
        autosaveInterval: parseInt(process.env.AUTOSAVE_INTERVAL),
        autosaveMaxAge: 3600000,  // 1 hour
        maxRecentProjects: parseInt(process.env.MAX_RECENT_PROJECTS),
    },
    gpu: {
        numRasterThreads: parseInt(process.env.GPU_NUM_RASTER_THREADS),
        maxActiveWebGLContexts: parseInt(process.env.GPU_MAX_WEBGL_CONTEXTS),
    },
    logging: {
        level: process.env.LOG_LEVEL,
        fileLogging: process.env.LOG_TO_FILE,
    },
    blockly: {
        codeGenerationDebounce: parseInt(process.env.BLOCKLY_CODE_GENERATION_DEBOUNCE),
        codeUpdateDelay: parseInt(process.env.BLOCKLY_CODE_UPDATE_DELAY),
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

