# Cublocks Testing Guide

**Status**: ✅ Implemented (Task 10 - PRODUCTION_READINESS_PLAN.md)  
**Date**: December 8, 2025  
**Coverage Target**: 20% minimum

## Overview

This testing infrastructure provides automated unit tests for Cublocks V2 focusing on critical code paths that could cause data loss or crashes.

## Quick Start

### Install Dependencies

```bash
npm install --save-dev jest babel-jest @babel/preset-env
```

### Run Tests

```bash
# Run all tests
npm test

# Run with coverage report
npm run test:coverage

# Run in watch mode (for development)
npm run test:watch

# Run with verbose output
npm run test:verbose
```

## Test Structure

```
cublocks/
├── jest.config.js              # Jest configuration
├── jest.setup.js               # Test setup (mocks, globals)
├── .babelrc                    # Babel config for ES6+ support
├── __mocks__/                  # Mock files for assets
│   ├── styleMock.js
│   └── fileMock.js
└── src/
    ├── main/backend/__tests__/
    │   └── ipcValidation.test.js  # IPC validation tests
    └── renderer/__tests__/
        └── python-generator.test.js  # Python generator tests
```

## Test Coverage

### Current Test Files

#### 1. **IPC Validation Tests** (`src/main/backend/__tests__/ipcValidation.test.js`)

Tests the Joi validation schemas that protect IPC handlers from invalid data.

**Covered Scenarios**:
- ✅ Valid port connections
- ✅ Empty/missing port rejection
- ✅ Code size limits (50KB max)
- ✅ Filename pattern validation (no spaces/special chars)
- ✅ Content size limits (1MB max)
- ✅ Filename length limits (255 chars max)
- ✅ Folder path handling
- ✅ Module name validation
- ✅ Undefined channel warnings

**Test Count**: 18 tests

#### 2. **Python Generator Tests** (`src/renderer/__tests__/python-generator.test.js`)

Tests the Blockly to MicroPython code generation system.

**Covered Scenarios**:
- ✅ Print statement generation
- ✅ Digital write (Pin.OUT)
- ✅ Digital read (Pin.IN)
- ✅ Analog read (ADC)
- ✅ Delay (utime.sleep_ms)
- ✅ Forever loops (while True)
- ✅ Import management
- ✅ Import deduplication

**Test Count**: 15 tests

### Coverage Thresholds

```javascript
coverageThreshold: {
    global: {
        statements: 20%,  // 20% of statements tested
        branches: 15%,    // 15% of branches tested
        functions: 20%,   // 20% of functions tested
        lines: 20%        // 20% of lines tested
    }
}
```

These thresholds will **fail the build** if not met, ensuring code quality doesn't regress.

## Writing New Tests

### Test File Naming

- **Unit tests**: `filename.test.js`
- **Integration tests**: `filename.spec.js`
- **Location**: Place tests in `__tests__/` folder next to source code

### Example Test Structure

```javascript
describe('Feature Name', () => {
    // Setup
    beforeEach(() => {
        // Reset state before each test
    });

    // Cleanup
    afterEach(() => {
        // Clean up after each test
    });

    describe('Specific Function', () => {
        test('should do something expected', () => {
            // Arrange
            const input = 'test data';
            
            // Act
            const result = functionToTest(input);
            
            // Assert
            expect(result).toBe('expected output');
        });

        test('should handle edge case', () => {
            const result = functionToTest(null);
            expect(result).toBeNull();
        });
    });
});
```

### Common Patterns

#### Mocking Electron IPC

```javascript
const mockIpcRenderer = {
    invoke: jest.fn(),
    on: jest.fn(),
    send: jest.fn()
};

global.window = {
    ipcRenderer: mockIpcRenderer
};
```

#### Mocking Blockly Blocks

```javascript
const mockBlock = {
    getFieldValue: jest.fn((field) => {
        if (field === 'PIN') return '2';
        if (field === 'STATE') return '1';
        return null;
    }),
    getInput: jest.fn(),
    setCheck: jest.fn()
};

const mockGenerator = {
    imports_: {},
    definitions_: {},
    valueToCode: jest.fn(() => ''),
    statementToCode: jest.fn(() => '')
};
```

#### Testing Async Functions

```javascript
test('should handle async operation', async () => {
    const result = await asyncFunction();
    expect(result).resolves.toBe('success');
});

test('should reject on error', async () => {
    await expect(asyncFunction()).rejects.toThrow('Error message');
});
```

## Configuration

### jest.config.js

Key settings:

```javascript
{
    testEnvironment: 'node',           // Use Node.js environment
    testMatch: ['**/__tests__/**/*.test.js'],  // Test file pattern
    collectCoverageFrom: ['src/**/*.{js,jsx}'],  // Coverage sources
    coverageThreshold: { /* ... */ },  // Minimum coverage
    setupFilesAfterEnv: ['<rootDir>/jest.setup.js']  // Setup file
}
```

### jest.setup.js

Global mocks and configuration:

- Electron IPC mocks
- Console suppression (unless DEBUG_TESTS=true)
- Global test utilities

## CI/CD Integration

### GitHub Actions Example

```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: npm ci
      - run: npm test
      - run: npm run test:coverage
      - uses: codecov/codecov-action@v2
        with:
          files: ./coverage/lcov.info
```

## Debugging Tests

### Enable Verbose Logging

```bash
DEBUG_TESTS=true npm test
```

This will show console.log output during tests.

### Run Single Test File

```bash
npm test -- src/main/backend/__tests__/ipcValidation.test.js
```

### Run Single Test Case

```bash
npm test -- -t "should accept valid port"
```

### Debug in VS Code

Create `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Jest Debug",
      "program": "${workspaceFolder}/node_modules/.bin/jest",
      "args": ["--runInBand", "--no-cache"],
      "console": "integratedTerminal",
      "internalConsoleOptions": "neverOpen"
    }
  ]
}
```

## Best Practices

### 1. **Test Behavior, Not Implementation**

✅ Good:
```javascript
test('should reject invalid email', () => {
    const result = validateEmail('notanemail');
    expect(result.valid).toBe(false);
});
```

❌ Bad:
```javascript
test('should call regex test method', () => {
    const spy = jest.spyOn(String.prototype, 'match');
    validateEmail('test@test.com');
    expect(spy).toHaveBeenCalled();
});
```

### 2. **Keep Tests Fast**

- Avoid actual file I/O (mock fs)
- Avoid network calls (mock fetch/axios)
- Avoid setTimeout/setInterval (use jest.useFakeTimers())

### 3. **Test Edge Cases**

- Empty input: `''`, `null`, `undefined`
- Boundary values: `0`, `-1`, `MAX_INT`
- Special characters: `< > & " ' /`
- Large inputs: Max size limits

### 4. **Use Descriptive Names**

✅ Good:
```javascript
test('should reject filename with spaces and return pattern error', () => { ... });
```

❌ Bad:
```javascript
test('test validation', () => { ... });
```

### 5. **One Assertion Per Test (Usually)**

Exceptions: When testing multiple properties of the same object.

## Priority Test Areas

Focus testing efforts on these critical paths:

### P0 (Critical - Must Test)
- ✅ IPC message validation
- ✅ Python code generation
- ⏳ File save/load operations
- ⏳ Serial port communication
- ⏳ Error boundary behavior

### P1 (Important - Should Test)
- ⏳ Blockly workspace serialization
- ⏳ Configuration loading
- ⏳ Logger output
- ⏳ Navigation system

### P2 (Nice to Have)
- ⏳ UI component rendering
- ⏳ Translation loading
- ⏳ Theme switching

## Troubleshooting

### "Cannot find module" Errors

**Cause**: Import path issues or missing dependencies.

**Solution**: Check module name mapper in `jest.config.js`:
```javascript
moduleNameMapper: {
    '\\.(css|less|scss)$': '<rootDir>/__mocks__/styleMock.js'
}
```

### "regeneratorRuntime is not defined"

**Cause**: Missing Babel preset for async/await.

**Solution**: Ensure `.babelrc` includes:
```json
{
  "presets": ["@babel/preset-env"]
}
```

### Tests Pass Locally But Fail in CI

**Cause**: Different Node versions or missing dependencies.

**Solution**:
1. Check Node version: `node --version`
2. Use exact versions in CI: `npm ci` instead of `npm install`
3. Check for environment-specific code

### Coverage Not Reaching 20%

**Cause**: Not enough test files or critical code untested.

**Solution**:
1. Run `npm run test:coverage` to see report
2. Check `coverage/lcov-report/index.html` in browser
3. Add tests for uncovered files
4. Focus on high-impact files first

## Next Steps

To reach production-ready testing (40% coverage):

1. **Add File Operation Tests** - Test save/load/rename/delete
2. **Add Serial Communication Tests** - Mock SerialPort, test board.open()
3. **Add Integration Tests** - Test full IPC flow
4. **Add UI Component Tests** - Test React components with @testing-library/react
5. **Set Up CI/CD** - Automate test runs on every commit

## Resources

- **Jest Documentation**: https://jestjs.io/docs/getting-started
- **Testing Library**: https://testing-library.com/docs/react-testing-library/intro/
- **Jest Cheat Sheet**: https://github.com/sapegin/jest-cheat-sheet

---

**Implemented by**: AI Coding Agent  
**Reviewed by**: Pending  
**Status**: In Progress ⏳ (Task 10 from PRODUCTION_READINESS_PLAN.md)
