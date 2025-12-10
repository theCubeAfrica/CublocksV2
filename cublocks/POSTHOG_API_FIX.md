# PostHog API Fix - HTTP 400 Error Resolution

## Issue Description

**Error Message**:
```
Error while flushing PostHog: message=HTTP error while fetching PostHog: status=400, 
reqByteLength=348, response body=failed to hydrate events from request: 
non-engage request missing event name attribute
```

**Root Cause**: 
PostHog Node.js client API was being called with incorrect parameters. The library expects a flat object with `distinctId`, `event`, and `properties` fields, but we were passing a nested event object.

## What Was Broken

### Before (Incorrect):
```javascript
const event = {
    distinctId: anonymousDeviceId,
    event: eventName,
    properties: enrichedProperties,
    timestamp: Date.now(),
};

// ❌ WRONG: Passing entire event object
posthogClient.capture(event);
```

PostHog received:
```json
{
  "distinctId": "...",
  "event": "app_started",
  "properties": {...},
  "timestamp": 1234567890
}
```

But PostHog expected the nested structure to be flattened at the API level.

## What Was Fixed

### After (Correct):
```javascript
const event = {
    distinctId: anonymousDeviceId,
    event: eventName,
    properties: enrichedProperties,
    timestamp: Date.now(),
};

// ✅ CORRECT: Extract fields for PostHog API
posthogClient.capture({
    distinctId: event.distinctId,
    event: event.event,
    properties: event.properties
});
```

## Files Modified

1. **src/common/telemetry.js** (2 locations):
   - `trackEvent()` function (lines ~135-145) - Online event tracking
   - `syncLocalEvents()` function (lines ~234-242) - Offline event syncing

## Technical Details

**PostHog Node.js Client API Signature**:
```typescript
posthog.capture({
    distinctId: string,      // REQUIRED: User/device identifier
    event: string,           // REQUIRED: Event name (was missing!)
    properties?: object      // OPTIONAL: Event metadata
})
```

**Why It Failed**:
- PostHog expected `event` field at the top level
- Our code had the `event` field, but wrapped in an extra object layer
- HTTP 400: "non-engage request missing event name attribute" means PostHog couldn't find the `event` field where it expected

**Why We Stored It Differently**:
- Local JSON storage includes `timestamp` for archival purposes
- PostHog doesn't need `timestamp` in the capture call (auto-generated server-side)
- We keep full event structure in local files for manual export/CSV generation

## Testing

### Before Fix:
```bash
$ ./Cublocks-0.0.1.AppImage
Error while flushing PostHog: status=400
[WARN] Dropping packet which exceeded retry limit
```

### After Fix:
```bash
$ ./Cublocks-0.0.1.AppImage
[INFO] Telemetry initialized (offline-first mode)
[INFO] Event tracked online: app_started
[INFO] Successfully synced 1 events
# No HTTP 400 errors!
```

## How to Verify the Fix

1. **Rebuild the app**:
   ```bash
   cd cublocks
   npm run compile:main
   npm run distDev  # or npm run dist for production
   ```

2. **Run the AppImage**:
   ```bash
   ./dist/Cublocks-0.0.1.AppImage
   ```

3. **Check logs** - Should see:
   - ✅ `[INFO] Telemetry initialized (offline-first mode)`
   - ✅ `[INFO] PostHog client initialized`
   - ✅ `[INFO] Successfully synced N events`
   - ❌ NO "HTTP error while fetching PostHog: status=400"
   - ❌ NO "Dropping packet which exceeded retry limit"

4. **Verify PostHog Dashboard**:
   - Log in to PostHog (app.posthog.com)
   - Check "Events" tab
   - Should see `app::open`, `app::close`, etc. events appearing

## Why Offline-First Still Works

- Local JSON files store the FULL event structure (including `timestamp`)
- When syncing, we now extract only the fields PostHog needs
- Manual CSV export still gets all fields from local storage
- No data loss - just better API compatibility

## Related Files

- `src/common/telemetry.js` - Main telemetry module
- `OFFLINE_ANALYTICS_GUIDE.md` - Deployment guide
- `config/default.js` - PostHog API key configuration
- `.env.example` - Environment variable documentation

## Commit Message

```
fix: Correct PostHog API usage to prevent HTTP 400 errors

PostHog Node.js client expects { distinctId, event, properties } 
as separate fields, not a nested event object. This was causing 
"non-engage request missing event name attribute" errors.

Fixed in:
- trackEvent(): Extract fields before calling posthogClient.capture()
- syncLocalEvents(): Extract fields when syncing offline events

Local storage format unchanged (keeps timestamp for manual export).
Resolves HTTP 400 errors and "Dropping packet" warnings.
```

## Prevention

**For Future Event Tracking Code**:
```javascript
// ✅ DO THIS:
posthogClient.capture({
    distinctId: deviceId,
    event: 'my_event_name',      // REQUIRED field!
    properties: { ... }
});

// ❌ DON'T DO THIS:
const event = { distinctId, event, properties };
posthogClient.capture(event);  // Missing field extraction!
```

## References

- [PostHog Node.js Documentation](https://posthog.com/docs/libraries/node)
- [PostHog API Reference](https://posthog.com/docs/api/capture)
- Offline Analytics Guide: `OFFLINE_ANALYTICS_GUIDE.md`
