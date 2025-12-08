# Testing Sentry Crash Reporting

This guide shows you how to verify that Sentry crash reporting is working correctly in Cublocks.

## Prerequisites

**IMPORTANT**: Sentry only activates in production mode. Before testing:

1. Open `.env` file
2. Change `NODE_ENV=development` to `NODE_ENV=production`
3. Restart the app

## Testing Methods

### Method 1: Browser Console (Recommended)

The easiest way to test Sentry is via the browser console:

1. Start the app: `npm start`
2. Open DevTools: Press `F12` or `Ctrl+Shift+I`
3. Go to the **Console** tab
4. Run test commands:

```javascript
// Run all safe tests (no crashes)
window.sentryTests.runAllSafeTests()

// Or test individually:

// Test 1: Renderer JavaScript error
window.sentryTests.rendererJSError()

// Test 2: Renderer manual error capture
window.sentryTests.rendererManualCapture()

// Test 3: Main process JavaScript error
window.sentryTests.mainProcessJSError()

// Test 4: Renderer native crash (⚠️ CRASHES APP!)
window.sentryTests.rendererNativeCrash()

// Test 5: Main process native crash (⚠️ CRASHES APP!)
window.sentryTests.mainProcessNativeCrash()
```

### Method 2: Manual Code Testing

If you want to test in specific components:

**Renderer Process Error:**
```javascript
// Add to any renderer component
myUndefinedFunction(); // Throws error
```

**Main Process Error:**
```javascript
// Add to src/main/index.js or any main process file
myUndefinedFunction(); // Throws error
```

**Native Crash (⚠️ DANGEROUS - Crashes app):**
```javascript
// Renderer or main process
process.crash();
```

## Verifying Sentry Capture

After triggering test errors:

1. Go to your Sentry dashboard: https://sentry.io
2. Navigate to your project
3. Check **Issues** tab
4. You should see the test errors appear (may take a few seconds)

### Expected Behavior

**In Development Mode (`NODE_ENV=development`):**
- Console shows: `[Sentry] Skipped (not production environment)`
- Errors logged to console but NOT sent to Sentry
- Good for testing without polluting Sentry with dev errors

**In Production Mode (`NODE_ENV=production`):**
- Console shows: `[Sentry] Initialized successfully`
- Errors are captured and sent to Sentry
- Check Sentry dashboard to verify

## Test Results Checklist

- [ ] Set `NODE_ENV=production` in `.env`
- [ ] Restarted app
- [ ] Console shows `[Sentry] Initialized successfully`
- [ ] Ran `window.sentryTests.runAllSafeTests()`
- [ ] Saw test logs in console
- [ ] Checked Sentry dashboard
- [ ] Confirmed 3 errors appear in Sentry Issues

## Error Details

When tests run successfully, you should see these errors in Sentry:

1. **ReferenceError: myUndefinedFunction is not defined**
   - Source: Renderer process
   - Type: JavaScript exception
   - Triggered by: `testRendererJSError()`

2. **Error: Test error from renderer process**
   - Source: Renderer process
   - Type: Manual capture
   - Tags: `test: manual-capture`
   - Triggered by: `testRendererManualCapture()`

3. **ReferenceError: thisWillCauseAnError is not defined**
   - Source: Main process
   - Type: JavaScript exception
   - Triggered by: `testMainProcessJSError()`

## Troubleshooting

### "Sentry not available" message
- **Cause**: `NODE_ENV` is not set to `production`
- **Fix**: Update `.env` and restart app

### No errors in Sentry dashboard
- **Check**: Is `SENTRY_DSN` correct in `.env`?
- **Check**: Is internet connection working?
- **Wait**: Errors can take 30-60 seconds to appear
- **Verify**: Look in browser DevTools Network tab for Sentry API calls

### App crashes immediately
- **Cause**: You triggered a native crash test
- **Expected**: This is intentional for testing crash reporting
- **Fix**: Restart the app

## Cleanup

After testing:

1. Change `.env` back to `NODE_ENV=development`
2. Restart app
3. Archive or delete test issues in Sentry dashboard

## Integration Tests

The test utilities are located in:
- **Renderer tests**: `src/renderer/utils/sentryTestUtils.js`
- **Main process handlers**: `src/main/backend/ipc.js` (lines 643-672)

These are automatically loaded when the robotics view loads, making tests available globally via `window.sentryTests`.
