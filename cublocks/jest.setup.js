// Jest setup file
// Runs before each test suite

// Mock Electron for tests
global.mockElectron = {
    ipcMain: {
        handle: jest.fn(),
        on: jest.fn(),
        send: jest.fn()
    },
    ipcRenderer: {
        invoke: jest.fn(),
        on: jest.fn(),
        send: jest.fn()
    },
    app: {
        getVersion: jest.fn(() => '0.0.1'),
        getPath: jest.fn(() => '/mock/path'),
        isPackaged: false
    }
};

// Suppress console logs during tests (unless debugging)
if (!process.env.DEBUG_TESTS) {
    global.console = {
        ...console,
        log: jest.fn(),
        debug: jest.fn(),
        info: jest.fn(),
        warn: jest.fn(),
        error: jest.fn()
    };
}
