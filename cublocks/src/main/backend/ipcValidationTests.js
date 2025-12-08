/**
 * IPC Validation Test Suite
 * Run with: node src/main/backend/ipcValidationTests.js
 */

const { validate } = require('./ipcValidation');

function testValidation() {
    console.log('\n========== IPC Validation Test Suite ==========\n');
    
    let passedTests = 0;
    let failedTests = 0;
    
    const tests = [
        // Test 1: Valid serial_connect
        {
            name: 'serial_connect - valid port',
            channel: 'serial_connect',
            data: { port: '/dev/ttyUSB0' },
            shouldPass: true
        },
        
        // Test 2: Invalid serial_connect (empty port)
        {
            name: 'serial_connect - empty port',
            channel: 'serial_connect',
            data: { port: '' },
            shouldPass: false
        },
        
        // Test 3: Valid serial_run
        {
            name: 'serial_run - valid code',
            channel: 'serial_run',
            data: { 
                port: '/dev/ttyUSB0',
                code: 'print("hello")'
            },
            shouldPass: true
        },
        
        // Test 4: Invalid serial_run (code too large)
        {
            name: 'serial_run - code exceeds 50KB',
            channel: 'serial_run',
            data: { 
                port: '/dev/ttyUSB0',
                code: 'x' * 60000  // 60KB
            },
            shouldPass: false
        },
        
        // Test 5: Invalid serial_run (missing code)
        {
            name: 'serial_run - missing code',
            channel: 'serial_run',
            data: { 
                port: '/dev/ttyUSB0'
            },
            shouldPass: false
        },
        
        // Test 6: Valid serial_saveFileContent
        {
            name: 'serial_saveFileContent - valid data',
            channel: 'serial_saveFileContent',
            data: { 
                port: '/dev/ttyUSB0',
                code: 'print("hello")',
                filename: 'main.py'
            },
            shouldPass: true
        },
        
        // Test 7: Invalid serial_saveFileContent (bad filename)
        {
            name: 'serial_saveFileContent - invalid filename with spaces',
            channel: 'serial_saveFileContent',
            data: { 
                port: '/dev/ttyUSB0',
                code: 'print("hello")',
                filename: 'my file.py'  // Spaces not allowed
            },
            shouldPass: false
        },
        
        // Test 8: Invalid serial_saveFileContent (content too large)
        {
            name: 'serial_saveFileContent - content exceeds 1MB',
            channel: 'serial_saveFileContent',
            data: { 
                port: '/dev/ttyUSB0',
                code: 'x'.repeat(1100000),  // 1.1MB
                filename: 'large.py'
            },
            shouldPass: false
        },
        
        // Test 9: Valid serial_removeFile
        {
            name: 'serial_removeFile - valid data',
            channel: 'serial_removeFile',
            data: { 
                port: '/dev/ttyUSB0',
                filename: 'old_file.py'
            },
            shouldPass: true
        },
        
        // Test 10: Invalid serial_removeFile (filename too long)
        {
            name: 'serial_removeFile - filename exceeds 255 chars',
            channel: 'serial_removeFile',
            data: { 
                port: '/dev/ttyUSB0',
                filename: 'a'.repeat(300)
            },
            shouldPass: false
        },
        
        // Test 11: Valid serial_listFiles
        {
            name: 'serial_listFiles - valid with folder',
            channel: 'serial_listFiles',
            data: { 
                port: '/dev/ttyUSB0',
                folder: '/lib'
            },
            shouldPass: true
        },
        
        // Test 12: Valid serial_listFiles (empty folder defaults to /)
        {
            name: 'serial_listFiles - empty folder',
            channel: 'serial_listFiles',
            data: { 
                port: '/dev/ttyUSB0',
                folder: ''
            },
            shouldPass: true
        },
        
        // Test 13: Valid serial_addModule
        {
            name: 'serial_addModule - valid module name',
            channel: 'serial_addModule',
            data: { 
                port: '/dev/ttyUSB0',
                moduleName: 'my_module.py'
            },
            shouldPass: true
        },
        
        // Test 14: Invalid serial_addModule (special chars)
        {
            name: 'serial_addModule - invalid module name with special chars',
            channel: 'serial_addModule',
            data: { 
                port: '/dev/ttyUSB0',
                moduleName: 'module@#$.py'
            },
            shouldPass: false
        },
        
        // Test 15: Undefined channel (should warn but pass)
        {
            name: 'undefined_channel - no schema',
            channel: 'undefined_channel',
            data: { anything: 'goes' },
            shouldPass: true  // No schema = pass through with warning
        }
    ];
    
    tests.forEach((test, index) => {
        const result = validate(test.channel, test.data);
        const passed = result.valid === test.shouldPass;
        
        if (passed) {
            console.log(`✅ Test ${index + 1}: ${test.name}`);
            passedTests++;
        } else {
            console.log(`❌ Test ${index + 1}: ${test.name}`);
            console.log(`   Expected: ${test.shouldPass ? 'PASS' : 'FAIL'}`);
            console.log(`   Got: ${result.valid ? 'PASS' : 'FAIL'}`);
            if (result.error) {
                console.log(`   Error: ${result.error}`);
            }
            failedTests++;
        }
    });
    
    console.log('\n========== Test Summary ==========');
    console.log(`Total Tests: ${tests.length}`);
    console.log(`Passed: ${passedTests} ✅`);
    console.log(`Failed: ${failedTests} ❌`);
    console.log(`Success Rate: ${((passedTests / tests.length) * 100).toFixed(1)}%`);
    console.log('==================================\n');
    
    return failedTests === 0;
}

// Run tests
if (require.main === module) {
    const success = testValidation();
    process.exit(success ? 0 : 1);
}

module.exports = { testValidation };
