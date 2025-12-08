/**
 * IPC Validation Tests
 * Tests the Joi validation schemas for IPC message validation
 */

const { validate } = require('../ipcValidation');

describe('IPC Validation', () => {
    describe('serial_connect', () => {
        test('should accept valid port', () => {
            const result = validate('serial_connect', { port: '/dev/ttyUSB0' });
            expect(result.valid).toBe(true);
            expect(result.data.port).toBe('/dev/ttyUSB0');
        });

        test('should reject empty port', () => {
            const result = validate('serial_connect', { port: '' });
            expect(result.valid).toBe(false);
            expect(result.error).toContain('not allowed to be empty');
        });

        test('should reject missing port', () => {
            const result = validate('serial_connect', {});
            expect(result.valid).toBe(false);
            expect(result.error).toContain('required');
        });
    });

    describe('serial_run', () => {
        test('should accept valid code', () => {
            const result = validate('serial_run', {
                port: '/dev/ttyUSB0',
                code: 'print("hello")'
            });
            expect(result.valid).toBe(true);
        });

        test('should reject code over 50KB', () => {
            const result = validate('serial_run', {
                port: '/dev/ttyUSB0',
                code: 'x'.repeat(60000)
            });
            expect(result.valid).toBe(false);
            expect(result.error).toContain('length');
        });

        test('should reject missing code', () => {
            const result = validate('serial_run', {
                port: '/dev/ttyUSB0'
            });
            expect(result.valid).toBe(false);
            expect(result.error).toContain('required');
        });
    });

    describe('serial_saveFileContent', () => {
        test('should accept valid data', () => {
            const result = validate('serial_saveFileContent', {
                port: '/dev/ttyUSB0',
                code: 'print("test")',
                filename: 'main.py'
            });
            expect(result.valid).toBe(true);
        });

        test('should reject filename with spaces', () => {
            const result = validate('serial_saveFileContent', {
                port: '/dev/ttyUSB0',
                code: 'print("test")',
                filename: 'my file.py'
            });
            expect(result.valid).toBe(false);
            expect(result.error).toContain('pattern');
        });

        test('should reject content over 1MB', () => {
            const result = validate('serial_saveFileContent', {
                port: '/dev/ttyUSB0',
                code: 'x'.repeat(1100000),
                filename: 'large.py'
            });
            expect(result.valid).toBe(false);
            expect(result.error).toContain('length');
        });

        test('should accept filename with path', () => {
            const result = validate('serial_saveFileContent', {
                port: '/dev/ttyUSB0',
                code: 'print("test")',
                filename: 'lib/mymodule.py'
            });
            expect(result.valid).toBe(true);
        });
    });

    describe('serial_removeFile', () => {
        test('should accept valid filename', () => {
            const result = validate('serial_removeFile', {
                port: '/dev/ttyUSB0',
                filename: 'old_file.py'
            });
            expect(result.valid).toBe(true);
        });

        test('should reject filename over 255 chars', () => {
            const result = validate('serial_removeFile', {
                port: '/dev/ttyUSB0',
                filename: 'a'.repeat(300)
            });
            expect(result.valid).toBe(false);
            expect(result.error).toContain('length');
        });
    });

    describe('serial_listFiles', () => {
        test('should accept valid folder', () => {
            const result = validate('serial_listFiles', {
                port: '/dev/ttyUSB0',
                folder: '/lib'
            });
            expect(result.valid).toBe(true);
        });

        test('should accept empty folder (defaults to /)', () => {
            const result = validate('serial_listFiles', {
                port: '/dev/ttyUSB0',
                folder: ''
            });
            expect(result.valid).toBe(true);
        });
    });

    describe('serial_addModule', () => {
        test('should accept valid module name', () => {
            const result = validate('serial_addModule', {
                port: '/dev/ttyUSB0',
                moduleName: 'my_module.py'
            });
            expect(result.valid).toBe(true);
        });

        test('should reject module name with special chars', () => {
            const result = validate('serial_addModule', {
                port: '/dev/ttyUSB0',
                moduleName: 'module@#$.py'
            });
            expect(result.valid).toBe(false);
            expect(result.error).toContain('pattern');
        });
    });

    describe('undefined channel', () => {
        test('should pass through with warning', () => {
            const result = validate('undefined_channel', { anything: 'goes' });
            expect(result.valid).toBe(true);
        });
    });
});
