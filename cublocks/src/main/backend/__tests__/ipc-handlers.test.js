/**
 * IPC Handler Tests
 * Tests serial operation handlers without real hardware
 */

const { validate } = require('../ipcValidation');

describe('IPC Handler Integration', () => {
    let mockBoard;
    let mockWindow;
    let handlers;

    beforeEach(() => {
        // Mock MicroPythonBoard
        mockBoard = {
            open: jest.fn().mockResolvedValue(undefined),
            close: jest.fn().mockResolvedValue(undefined),
            run: jest.fn().mockResolvedValue(undefined),
            stop: jest.fn().mockResolvedValue(undefined),
            get_prompt: jest.fn().mockResolvedValue(undefined),
            ls: jest.fn().mockResolvedValue([]),
            put: jest.fn().mockResolvedValue(undefined),
            rm: jest.fn().mockResolvedValue(undefined),
            serial: {
                isOpen: false,
                on: jest.fn()
            }
        };

        mockWindow = {
            webContents: {
                send: jest.fn()
            }
        };
    });

    describe('serial_connect handler', () => {
        test('should validate port before connecting', async () => {
            const result = validate('serial_connect', { port: '/dev/ttyUSB0' });
            
            expect(result.valid).toBe(true);
            expect(result.data.port).toBe('/dev/ttyUSB0');
        });

        test('should reject invalid port', async () => {
            const result = validate('serial_connect', { port: '' });
            
            expect(result.valid).toBe(false);
            expect(result.error).toBeDefined();
        });

        test('should handle connection success', async () => {
            mockBoard.open.mockResolvedValue(undefined);
            
            // Simulate handler
            const handler = async (port) => {
                const { valid, data, error } = validate('serial_connect', { port });
                if (!valid) return { success: false, error };
                
                await mockBoard.open(data.port);
                return { success: true };
            };
            
            const result = await handler('/dev/ttyUSB0');
            
            expect(result.success).toBe(true);
            expect(mockBoard.open).toHaveBeenCalledWith('/dev/ttyUSB0');
        });

        test('should handle connection failure', async () => {
            mockBoard.open.mockRejectedValue(new Error('Device not found'));
            
            const handler = async (port) => {
                try {
                    const { valid, data, error } = validate('serial_connect', { port });
                    if (!valid) return { success: false, error };
                    
                    await mockBoard.open(data.port);
                    return { success: true };
                } catch (err) {
                    return { success: false, error: err.message };
                }
            };
            
            const result = await handler('/dev/ttyUSB0');
            
            expect(result.success).toBe(false);
            expect(result.error).toContain('Device not found');
        });
    });

    describe('serial_run handler', () => {
        test('should validate code before execution', () => {
            const validCode = 'print("hello")';
            const result = validate('serial_run', { port: '/dev/ttyUSB0', code: validCode });
            
            expect(result.valid).toBe(true);
            expect(result.data.code).toBe(validCode);
        });

        test('should reject empty code', () => {
            const result = validate('serial_run', { port: '/dev/ttyUSB0', code: '' });
            
            expect(result.valid).toBe(false);
        });

        test('should reject code over 50KB', () => {
            const largeCode = 'x'.repeat(60000);
            const result = validate('serial_run', { port: '/dev/ttyUSB0', code: largeCode });
            
            expect(result.valid).toBe(false);
            expect(result.error).toContain('length');
        });

        test('should execute valid code', async () => {
            mockBoard.run.mockResolvedValue(undefined);
            
            const handler = async (port, code) => {
                const { valid, data, error } = validate('serial_run', { port, code });
                if (!valid) return { success: false, error };
                
                await mockBoard.stop();
                await mockBoard.run(data.code);
                return { success: true };
            };
            
            const result = await handler('/dev/ttyUSB0', 'print("test")');
            
            expect(result.success).toBe(true);
            expect(mockBoard.stop).toHaveBeenCalled();
            expect(mockBoard.run).toHaveBeenCalledWith('print("test")');
        });
    });

    describe('serial_saveFileContent handler', () => {
        test('should validate filename pattern', () => {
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
            const largeContent = 'x'.repeat(1100000);
            const result = validate('serial_saveFileContent', {
                port: '/dev/ttyUSB0',
                code: largeContent,
                filename: 'large.py'
            });
            
            expect(result.valid).toBe(false);
        });

        test('should accept filename with path', () => {
            const result = validate('serial_saveFileContent', {
                port: '/dev/ttyUSB0',
                code: 'import machine',
                filename: 'lib/mymodule.py'
            });
            
            expect(result.valid).toBe(true);
        });

        test('should save file to board', async () => {
            mockBoard.put.mockResolvedValue(undefined);
            
            const handler = async (port, code, filename) => {
                const { valid, data, error } = validate('serial_saveFileContent', { port, code, filename });
                if (!valid) return { success: false, error };
                
                await mockBoard.put(data.code, data.filename);
                return { success: true };
            };
            
            const result = await handler('/dev/ttyUSB0', 'print("save")', 'test.py');
            
            expect(result.success).toBe(true);
            expect(mockBoard.put).toHaveBeenCalledWith('print("save")', 'test.py');
        });
    });

    describe('serial_listFiles handler', () => {
        test('should list files in root', async () => {
            mockBoard.ls.mockResolvedValue(['main.py', 'boot.py']);
            
            const handler = async (port, folder) => {
                const { valid, data, error } = validate('serial_listFiles', { port, folder });
                if (!valid) return { success: false, error };
                
                const files = await mockBoard.ls(data.folder || '/');
                return { success: true, files };
            };
            
            const result = await handler('/dev/ttyUSB0', '/');
            
            expect(result.success).toBe(true);
            expect(result.files).toEqual(['main.py', 'boot.py']);
        });

        test('should handle empty folder path', async () => {
            mockBoard.ls.mockResolvedValue([]);
            
            const handler = async (port, folder) => {
                const { valid, data } = validate('serial_listFiles', { port, folder: folder || '' });
                const files = await mockBoard.ls(data.folder || '/');
                return { success: true, files };
            };
            
            const result = await handler('/dev/ttyUSB0', '');
            
            expect(result.success).toBe(true);
            expect(mockBoard.ls).toHaveBeenCalledWith('/');
        });
    });

    describe('serial_removeFile handler', () => {
        test('should validate filename before deletion', () => {
            const result = validate('serial_removeFile', {
                port: '/dev/ttyUSB0',
                filename: 'old_file.py'
            });
            
            expect(result.valid).toBe(true);
        });

        test('should delete file from board', async () => {
            mockBoard.rm.mockResolvedValue(undefined);
            
            const handler = async (port, filename) => {
                const { valid, data, error } = validate('serial_removeFile', { port, filename });
                if (!valid) return { success: false, error };
                
                await mockBoard.rm(data.filename);
                return { success: true };
            };
            
            const result = await handler('/dev/ttyUSB0', 'test.py');
            
            expect(result.success).toBe(true);
            expect(mockBoard.rm).toHaveBeenCalledWith('test.py');
        });

        test('should handle deletion failure', async () => {
            mockBoard.rm.mockRejectedValue(new Error('File not found'));
            
            const handler = async (port, filename) => {
                try {
                    const { valid, data, error } = validate('serial_removeFile', { port, filename });
                    if (!valid) return { success: false, error };
                    
                    await mockBoard.rm(data.filename);
                    return { success: true };
                } catch (err) {
                    return { success: false, error: err.message };
                }
            };
            
            const result = await handler('/dev/ttyUSB0', 'missing.py');
            
            expect(result.success).toBe(false);
            expect(result.error).toContain('File not found');
        });
    });

    describe('Error Handling', () => {
        test('should handle timeout errors', async () => {
            mockBoard.run.mockRejectedValue(new Error('ETIMEDOUT'));
            
            const handler = async (port, code) => {
                try {
                    await mockBoard.run(code);
                    return { success: true };
                } catch (err) {
                    if (err.message.includes('ETIMEDOUT')) {
                        return { success: false, error: 'Operation timed out' };
                    }
                    return { success: false, error: err.message };
                }
            };
            
            const result = await handler('/dev/ttyUSB0', 'while True: pass');
            
            expect(result.success).toBe(false);
            expect(result.error).toContain('timed out');
        });

        test('should handle disconnection errors', async () => {
            mockBoard.run.mockRejectedValue(new Error('Device disconnected'));
            
            const handler = async (code) => {
                try {
                    await mockBoard.run(code);
                    return { success: true };
                } catch (err) {
                    return { success: false, error: err.message };
                }
            };
            
            const result = await handler('print("test")');
            
            expect(result.success).toBe(false);
            expect(result.error).toContain('disconnected');
        });
    });
});
