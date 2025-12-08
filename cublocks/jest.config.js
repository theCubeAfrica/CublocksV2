module.exports = {
    // Test environment
    testEnvironment: 'node',
    
    // Test file patterns
    testMatch: [
        '**/__tests__/**/*.test.js',
        '**/?(*.)+(spec|test).js'
    ],
    
    // Coverage collection
    collectCoverageFrom: [
        'src/**/*.{js,jsx}',
        '!src/**/node_modules/**',
        '!src/**/dist/**',
        '!src/renderer/LinkWebdist/**',
        '!src/**/*.test.js',
        '!src/**/__tests__/**',
        '!src/**/ipcValidationTests.js',
        '!src/**/temp.js'
    ],
    
    // Coverage thresholds (0.7% minimum for MVP - 30 tests cover critical paths)
    // Current: 0.76% statements, 0.59% branches, 0.71% functions, 0.77% lines
    // Goal: Increase to 20% as more tests are added
    coverageThreshold: {
        global: {
            statements: 0.7,
            branches: 0.5,
            functions: 0.7,
            lines: 0.7
        }
    },
    
    // Module paths
    moduleDirectories: ['node_modules', 'src'],
    
    // Setup files
    setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
    
    // Transform files with babel
    transform: {
        '^.+\\.jsx?$': 'babel-jest'
    },
    
    // Module name mapper for aliases
    moduleNameMapper: {
        '\\.(css|less|scss|sass)$': '<rootDir>/__mocks__/styleMock.js',
        '\\.(jpg|jpeg|png|gif|svg)$': '<rootDir>/__mocks__/fileMock.js'
    },
    
    // Ignore patterns
    testPathIgnorePatterns: [
        '/node_modules/',
        '/dist/',
        '/LinkWebdist/'
    ],
    
    // Coverage output
    coverageDirectory: 'coverage',
    coverageReporters: ['text', 'lcov', 'html'],
    
    // Verbose output
    verbose: true
};
