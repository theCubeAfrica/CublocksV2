/**
 * Sentry Error Testing Utilities
 * 
 * This file provides functions to test Sentry crash reporting integration.
 * Use these to verify that errors are being captured and sent to Sentry.
 * 
 * IMPORTANT: Sentry only works when NODE_ENV=production in .env file
 */

const { ipcRenderer } = window.require?.('electron') || {};

/**
 * Test 1: Renderer Process - JavaScript Exception
 * Throws an undefined function error in the renderer process
 */
export function testRendererJSError() {
    console.log('[Sentry Test] Triggering renderer JavaScript error...');
    
    try {
        // This will throw: "myUndefinedFunction is not defined"
        myUndefinedFunction();
    } catch (error) {
        console.error('[Sentry Test] Caught renderer error:', error);
        // Re-throw to let Sentry capture it
        throw error;
    }
}

/**
 * Test 2: Renderer Process - Manual Error Capture
 * Manually captures an error with custom context
 */
export function testRendererManualCapture() {
    console.log('[Sentry Test] Sending manual error to Sentry...');
    
    // Check if Sentry is available in renderer
    if (window.Sentry) {
        window.Sentry.captureException(new Error('Test error from renderer process'), {
            tags: { test: 'manual-capture' },
            extra: { 
                timestamp: new Date().toISOString(),
                location: 'renderer process'
            }
        });
        console.log('[Sentry Test] Manual error sent to Sentry');
    } else {
        console.warn('[Sentry Test] Sentry not available in renderer (probably in development mode)');
    }
}

/**
 * Test 3: Renderer Process - Native Crash (DANGEROUS!)
 * Triggers a native crash in the renderer process
 * WARNING: This will crash the entire app!
 */
export function testRendererNativeCrash() {
    console.warn('[Sentry Test] TRIGGERING NATIVE CRASH - App will crash!');
    
    setTimeout(() => {
        process.crash();
    }, 1000);
}

/**
 * Test 4: Main Process - JavaScript Exception
 * Triggers an error in the main process via IPC
 */
export function testMainProcessJSError() {
    console.log('[Sentry Test] Requesting main process JavaScript error...');
    
    if (ipcRenderer) {
        ipcRenderer.invoke('test-sentry-js-error')
            .then(() => console.log('[Sentry Test] Main process error triggered'))
            .catch(err => console.error('[Sentry Test] Failed to trigger main error:', err));
    } else {
        console.warn('[Sentry Test] IPC not available');
    }
}

/**
 * Test 5: Main Process - Native Crash (DANGEROUS!)
 * Triggers a native crash in the main process
 * WARNING: This will crash the entire app!
 */
export function testMainProcessNativeCrash() {
    console.warn('[Sentry Test] ⚠️ REQUESTING MAIN PROCESS NATIVE CRASH - App will crash!');
    
    if (ipcRenderer) {
        ipcRenderer.invoke('test-sentry-native-crash')
            .then(() => console.log('[Sentry Test] Main process native crash triggered'))
            .catch(err => console.error('[Sentry Test] Failed to trigger main crash:', err));
    } else {
        console.warn('[Sentry Test] IPC not available');
    }
}

/**
 * Run all non-destructive tests
 * (Excludes native crash tests)
 */
export function runAllSafeTests() {
    console.log('[Sentry Test] Running all safe tests...');
    console.log('[Sentry Test] Make sure NODE_ENV=production in .env to see Sentry capture errors');
    console.log('');
    
    // Test 1: Renderer JS Error
    setTimeout(() => {
        console.log('[Sentry Test] Test 1/3: Renderer JS Error');
        try {
            testRendererJSError();
        } catch (e) {
            // Expected
        }
    }, 500);
    
    // Test 2: Renderer Manual Capture
    setTimeout(() => {
        console.log('[Sentry Test] Test 2/3: Renderer Manual Capture');
        testRendererManualCapture();
    }, 1500);
    
    // Test 3: Main Process JS Error
    setTimeout(() => {
        console.log('[Sentry Test] Test 3/3: Main Process JS Error');
        testMainProcessJSError();
    }, 2500);
    
    setTimeout(() => {
        console.log('');
        console.log('[Sentry Test] ✅ All safe tests completed!');
        console.log('[Sentry Test] Check Sentry dashboard to verify errors were captured');
    }, 4000);
}

// Make tests available globally for console testing
if (typeof window !== 'undefined') {
    window.sentryTests = {
        rendererJSError: testRendererJSError,
        rendererManualCapture: testRendererManualCapture,
        rendererNativeCrash: testRendererNativeCrash,
        mainProcessJSError: testMainProcessJSError,
        mainProcessNativeCrash: testMainProcessNativeCrash,
        runAllSafeTests: runAllSafeTests
    };
    
    console.log('[Sentry Test] Test utilities loaded. Available as window.sentryTests');
    console.log('[Sentry Test] Run window.sentryTests.runAllSafeTests() to test all safe errors');
}
