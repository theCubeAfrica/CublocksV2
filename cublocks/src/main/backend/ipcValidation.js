const Joi = require('joi');
const { ipcLog } = require('../../common/logger');

// Validation schemas for IPC channels
const schemas = {
    // Serial operations
    serial_connect: Joi.object({
        port: Joi.string().required().min(1).max(255)
            .description('Serial port path (e.g., /dev/ttyUSB0, COM3)')
    }),
    
    serial_run: Joi.object({
        port: Joi.string().required().min(1).max(255),
        code: Joi.string().required().max(50000)
            .description('Python code to execute (max 50KB)')
    }),
    
    serial_saveFileContent: Joi.object({
        port: Joi.string().required().min(1).max(255),
        code: Joi.string().required().max(1000000)
            .description('File content to save (max 1MB)'),
        filename: Joi.string().required().min(1).max(255)
            .pattern(/^[a-zA-Z0-9_\-\.\/]+$/)
            .description('Filename on board (alphanumeric, _, -, ., / only)')
    }),
    
    serial_removeFile: Joi.object({
        port: Joi.string().required().min(1).max(255),
        filename: Joi.string().required().min(1).max(255)
            .pattern(/^[a-zA-Z0-9_\-\.\/]+$/)
    }),
    
    serial_listFiles: Joi.object({
        port: Joi.string().required().min(1).max(255),
        folder: Joi.string().allow('').max(255).default('/')
            .description('Folder path on board (optional, defaults to /)')
    }),
    
    serial_addModule: Joi.object({
        port: Joi.string().required().min(1).max(255),
        moduleName: Joi.string().required().min(1).max(100)
            .pattern(/^[a-zA-Z0-9_\-\.]+$/)
            .description('Module name (alphanumeric, _, -, . only)')
    }),
    
    // File operations
    'load-file': Joi.object({
        filePath: Joi.string().required().min(1).max(4096)
            .description('Absolute path to file')
    }),
    
    'save-file': Joi.object({
        filePath: Joi.string().required().min(1).max(4096),
        content: Joi.alternatives().try(
            Joi.string(),
            Joi.binary()
        ).required()
            .description('File content (string or Buffer)')
    }),
    
    'update-folder': Joi.object({
        folder: Joi.string().required().min(1).max(4096)
    }),
    
    'remove-file': Joi.object({
        filePath: Joi.string().required().min(1).max(4096)
    }),
    
    'rename-file': Joi.object({
        oldPath: Joi.string().required().min(1).max(4096),
        newPath: Joi.string().required().min(1).max(4096)
    }),
    
    'create-folder': Joi.object({
        folderPath: Joi.string().required().min(1).max(4096)
    }),
    
    'remove-folder': Joi.object({
        folderPath: Joi.string().required().min(1).max(4096)
    }),
    
    'file-exists': Joi.object({
        filePath: Joi.string().required().min(1).max(4096)
    }),
    
    // Dialog operations
    'open-dialog': Joi.object({
        options: Joi.object().unknown(true).required()
            .description('Electron dialog options')
    }),
    
    // Window operations
    'set-window-size': Joi.object({
        minWidth: Joi.number().integer().min(200).max(10000).required(),
        minHeight: Joi.number().integer().min(200).max(10000).required()
    }),
    
    // URL operations
    'launch-app': Joi.object({
        urlScheme: Joi.string().required().uri({ scheme: ['http', 'https', 'file'] })
            .description('URL scheme to launch')
    }),
    
    'open-url': Joi.object({
        url: Joi.string().required().uri({ scheme: ['http', 'https'] })
            .description('External URL to open in browser')
    })
};

/**
 * Validate IPC message data against defined schema
 * @param {string} channel - IPC channel name
 * @param {any} data - Data to validate (object with named parameters)
 * @returns {{valid: boolean, data?: any, error?: string}}
 */
function validate(channel, data) {
    const schema = schemas[channel];
    
    if (!schema) {
        // No schema defined = pass through with warning
        ipcLog.warn(`No validation schema for IPC channel: ${channel}`);
        return { valid: true, data };
    }
    
    const { error, value } = schema.validate(data, {
        abortEarly: false,  // Report all errors, not just first
        stripUnknown: true  // Remove unknown properties
    });
    
    if (error) {
        const errorDetails = error.details.map(d => d.message).join('; ');
        ipcLog.error(`IPC validation failed for ${channel}: ${errorDetails}`);
        return { 
            valid: false, 
            error: `Invalid input: ${errorDetails}` 
        };
    }
    
    return { valid: true, data: value };
}

/**
 * Higher-order function to wrap IPC handlers with validation
 * @param {string} channel - IPC channel name
 * @param {Function} handler - Original IPC handler function
 * @returns {Function} Wrapped handler with validation
 */
function validateHandler(channel, handler) {
    return async (event, ...args) => {
        // Convert positional args to named object for validation
        const argNames = getArgNames(handler);
        const data = {};
        
        // Skip 'event' parameter and map remaining args
        argNames.slice(1).forEach((name, index) => {
            if (args[index] !== undefined) {
                data[name] = args[index];
            }
        });
        
        // Validate the data
        const { valid, data: validatedData, error } = validate(channel, data);
        
        if (!valid) {
            ipcLog.error(`Validation failed for ${channel}, rejecting request`);
            return { success: false, error };
        }
        
        // Call original handler with validated data (convert back to args)
        const validatedArgs = argNames.slice(1).map(name => validatedData[name]);
        return handler(event, ...validatedArgs);
    };
}

/**
 * Extract parameter names from function
 * @param {Function} func - Function to inspect
 * @returns {string[]} Parameter names
 */
function getArgNames(func) {
    const funcStr = func.toString();
    const match = funcStr.match(/\(([^)]*)\)/);
    if (!match) return [];
    
    return match[1]
        .split(',')
        .map(arg => arg.trim().split('=')[0].trim())
        .filter(arg => arg && arg !== '');
}

module.exports = { validate, validateHandler, schemas };
