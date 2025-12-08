# Environment Variables Migration Summary

## Overview
All hardcoded configuration values have been moved to environment variables managed through the `.env` file and centralized in `config/default.js`.

## Changes Made

### 1. New Files Created

#### `.env.example`
Template file for environment configuration. Users should copy this to `.env` and fill in their values.

**Key Sections:**
- **Crash Reporting**: Sentry DSN and environment
- **Logging**: Log level and file logging settings
- **Serial Port**: Timeouts, baudrate, auto-reconnect
- **Application**: Port, autosave interval, recent projects
- **Feature Flags**: Telemetry, auto-update, dev tools
- **GPU Optimizations**: Raster threads, WebGL contexts
- **Communication**: UART and DF module baudrates
- **Development**: NODE_ENV setting

### 2. Updated Configuration (`config/default.js`)

Added new configuration sections:
```javascript
communication: {
    uartBaudrate: parseInt(process.env.DEFAULT_UART_BAUDRATE) || 115200,
    dfBaudrate: parseInt(process.env.DEFAULT_DF_BAUDRATE) || 9600,
},
network: {
    localhost: '127.0.0.1',
}
```

### 3. Files Modified

#### Main Process Files

**`src/main/index.js`**
- Replaced `process.env.PORT || 8601` with `config.app.port`
- Replaced hardcoded `'2'` with `config.gpu.numRasterThreads`
- Replaced hardcoded `'2'` with `config.gpu.maxActiveWebGLContexts`
- Replaced `'127.0.0.1'` with `config.network.localhost`

**`src/main/backend/NodeWebSerialAdapter.js`**
- Replaced hardcoded `baudRate = 115200` with `baudRate = config.serial.baudRate`

**`src/main/backend/micropython.js`**
- Replaced hardcoded `baudRate: 115200` with `baudRate: config.serial.baudRate`

#### Renderer Process Files

**`src/renderer/components/ReplTerminal.jsx`**
- Replaced hardcoded `defaultBaud = 115200` with `defaultBaud = config.serial.baudRate`

**`src/renderer/components/SerialWorkspace.jsx`**
- Replaced hardcoded `defaultBaud={115200}` with `defaultBaud={config.serial.baudRate}`

**`src/renderer/generators/python.js`**
- Replaced hardcoded `baudrate=115200` in serial_write with `baudrate=${config.communication.uartBaudrate}`
- Replaced hardcoded `baudrate=9600` in init_dfplayer with `baudrate=${config.communication.dfBaudrate}`

**`src/renderer/robotics.jsx`**
- Replaced hardcoded `30000` with `config.app.autosaveInterval`

### 4. Environment Variables Added to `.env`

```env
# Crash Reporting
SENTRY_DSN=<your-sentry-dsn>
SENTRY_ENVIRONMENT=production

# Logging
LOG_LEVEL=info
LOG_TO_FILE=true

# Serial Port
SERIAL_TIMEOUT=20000
SERIAL_BAUDRATE=115200
SERIAL_AUTO_RECONNECT=true
CONNECT_TIMEOUT=5000

# Application
APP_PORT=8601
AUTOSAVE_INTERVAL=30000
MAX_RECENT_PROJECTS=10

# Feature Flags
ENABLE_TELEMETRY=false
ENABLE_AUTO_UPDATE=true
ENABLE_DEV_TOOLS=false

# GPU Optimizations
GPU_NUM_RASTER_THREADS=2
GPU_MAX_WEBGL_CONTEXTS=2

# Communication Defaults
DEFAULT_UART_BAUDRATE=115200
DEFAULT_DF_BAUDRATE=9600

# Development
NODE_ENV=development
```

## Migration Benefits

1. **Centralized Configuration**: All configuration in one place (`config/default.js`)
2. **Environment-Specific Settings**: Different values for dev/production via `.env`
3. **Security**: Sensitive values (Sentry DSN) in `.env` (gitignored)
4. **Flexibility**: Easy to change settings without code modifications
5. **Documentation**: `.env.example` documents all available options
6. **Type Safety**: Config values parsed to correct types (parseInt for numbers)

## Testing

Both webpack builds compile successfully:
- ✅ Main process: `npm run compile:main` - Success in 10211ms
- ✅ Renderer process: `npm run compile:renderer` - Success in 16059ms

## Usage

1. Copy `.env.example` to `.env`
2. Fill in your values (especially SENTRY_DSN if using crash reporting)
3. Run `npm start` - config automatically loaded
4. Modify `.env` values as needed for your environment

## Backwards Compatibility

All environment variables have sensible defaults in `config/default.js`, so the app works without `.env` file.

## Next Steps

1. Document config options in README.md
2. Add validation for environment variables (e.g., PORT must be valid number)
3. Consider adding more configurable values:
   - Window dimensions
   - Theme settings
   - Language preferences
   - Network timeouts
