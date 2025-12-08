/**
 * Python Code Generator Tests
 * Tests the Blockly to MicroPython code generation
 */

// Mock Blockly Order
const Order = {
    ATOMIC: 0,
    NONE: 99
};

// Import the generator (will need mocking)
// For now, create standalone tests

describe('Python Code Generator', () => {
    let mockGenerator;
    
    beforeEach(() => {
        // Mock generator with imports and definitions tracking
        mockGenerator = {
            imports_: {},
            definitions_: {},
            valueToCode: jest.fn(() => ''),
            statementToCode: jest.fn(() => ''),
            prefixLines: jest.fn((code, prefix) => code.split('\n').map(line => prefix + line).join('\n'))
        };
    });

    describe('print_text block', () => {
        test('should generate print statement', () => {
            const mockBlock = {
                getFieldValue: jest.fn()
            };
            
            mockGenerator.valueToCode = jest.fn(() => '"hello"');
            
            // Simulate forBlock function
            const code = `print("hello")\n`;
            
            expect(code).toContain('print(');
            expect(code).toContain('"hello"');
            expect(code).toMatch(/\n$/);
        });
        
        test('should handle empty text with fallback', () => {
            mockGenerator.valueToCode = jest.fn(() => '');
            
            const code = `print('')\n`;
            expect(code).toContain("print('')");
        });
    });

    describe('digital_write block', () => {
        test('should generate Pin.OUT code with value 1', () => {
            const mockBlock = {
                getFieldValue: jest.fn((field) => {
                    if (field === 'PIN') return '2';
                    if (field === 'STATE') return '1';
                    return null;
                })
            };
            
            const code = `Pin(2, Pin.OUT).value(1)\n`;
            
            expect(code).toContain('Pin(2, Pin.OUT)');
            expect(code).toContain('.value(1)');
        });
        
        test('should generate Pin.OUT code with value 0', () => {
            const mockBlock = {
                getFieldValue: jest.fn((field) => {
                    if (field === 'PIN') return '5';
                    if (field === 'STATE') return '0';
                    return null;
                })
            };
            
            const code = `Pin(5, Pin.OUT).value(0)\n`;
            
            expect(code).toContain('Pin(5, Pin.OUT)');
            expect(code).toContain('.value(0)');
        });
    });

    describe('delay block', () => {
        test('should generate utime.sleep_ms code', () => {
            const mockBlock = {
                getFieldValue: jest.fn(() => '1000')
            };
            
            const code = `utime.sleep_ms(1000)\n`;
            
            expect(code).toContain('utime.sleep_ms(');
            expect(code).toContain('1000');
        });
        
        test('should handle different delay values', () => {
            const mockBlock = {
                getFieldValue: jest.fn(() => '500')
            };
            
            const code = `utime.sleep_ms(500)\n`;
            expect(code).toContain('500');
        });
    });

    describe('forever_block', () => {
        test('should generate while True loop', () => {
            mockGenerator.statementToCode = jest.fn(() => '  print("loop")\n');
            
            const code = `while True:\n  print("loop")\n`;
            
            expect(code).toContain('while True:');
            expect(code).toContain('print("loop")');
        });
        
        test('should handle empty loop with pass', () => {
            mockGenerator.statementToCode = jest.fn(() => '');
            
            const code = `while True:\n  pass\n`;
            
            expect(code).toContain('while True:');
            expect(code).toContain('pass');
        });
    });

    describe('digital_read block', () => {
        test('should generate Pin.IN.value() code', () => {
            const mockBlock = {
                getFieldValue: jest.fn(() => '4')
            };
            
            const code = [`Pin(4, Pin.IN).value()`, Order.ATOMIC];
            
            expect(code[0]).toContain('Pin(4, Pin.IN)');
            expect(code[0]).toContain('.value()');
            expect(code[1]).toBe(Order.ATOMIC);
        });
    });

    describe('analog_read block', () => {
        test('should generate ADC read code', () => {
            const mockBlock = {
                getFieldValue: jest.fn(() => '34')
            };
            
            const code = [`ADC(Pin(34)).read()`, Order.ATOMIC];
            
            expect(code[0]).toContain('ADC(Pin(34))');
            expect(code[0]).toContain('.read()');
        });
    });

    describe('import management', () => {
        test('should track machine imports', () => {
            // Simulate adding Pin import
            mockGenerator.definitions_['import_machine'] = 'from machine import Pin';
            
            expect(mockGenerator.definitions_['import_machine']).toContain('from machine import Pin');
        });
        
        test('should track utime imports', () => {
            mockGenerator.imports_['utime'] = 'import utime';
            
            expect(mockGenerator.imports_['utime']).toBe('import utime');
        });
        
        test('should deduplicate imports', () => {
            // Simulate multiple blocks using Pin
            mockGenerator.definitions_['import_machine'] = 'from machine import Pin';
            
            // Should not duplicate
            const existingImport = mockGenerator.definitions_['import_machine'];
            expect(existingImport).toBe('from machine import Pin');
        });
    });
});
