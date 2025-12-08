/**
 * Structured logging module for Cublocks
 * Replaces scattered console.log statements with organized, filterable logging
 */

const LOG_LEVELS = {
    DEBUG: 0,
    INFO: 1,
    WARN: 2,
    ERROR: 3
};

const LOG_LEVEL_NAMES = ['DEBUG', 'INFO', 'WARN', 'ERROR'];

// Default log level from environment or INFO
const currentLogLevel = LOG_LEVELS[process.env.LOG_LEVEL?.toUpperCase()] || LOG_LEVELS.INFO;

class Logger {
    constructor(namespace) {
        this.namespace = namespace;
    }

    _log(level, ...args) {
        if (level < currentLogLevel) return;
        
        const levelName = LOG_LEVEL_NAMES[level];
        const timestamp = new Date().toISOString();
        const prefix = `[${timestamp}] [${levelName}] [${this.namespace}]`;
        
        // Use appropriate console method
        const method = level === LOG_LEVELS.ERROR ? 'error' :
                      level === LOG_LEVELS.WARN ? 'warn' :
                      'log';
        
        console[method](prefix, ...args);
    }

    debug(...args) {
        this._log(LOG_LEVELS.DEBUG, ...args);
    }

    info(...args) {
        this._log(LOG_LEVELS.INFO, ...args);
    }

    warn(...args) {
        this._log(LOG_LEVELS.WARN, ...args);
    }

    error(...args) {
        this._log(LOG_LEVELS.ERROR, ...args);
    }
}

const loggers = {};

function getLogger(namespace) {
    if (!loggers[namespace]) {
        loggers[namespace] = new Logger(namespace);
    }
    return loggers[namespace];
}

// Pre-created loggers for common modules
const mainLog = getLogger('main');
const rendererLog = getLogger('renderer');
const ipcLog = getLogger('ipc');
const serialLog = getLogger('serial');
const blocklyLog = getLogger('blockly');

module.exports = {
    getLogger,
    mainLog,
    rendererLog,
    ipcLog,
    serialLog,
    blocklyLog,
    LOG_LEVELS
};
