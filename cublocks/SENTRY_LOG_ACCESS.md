# Accessing Logs from China (or Anywhere) 🇨🇳

## Overview

With the enhanced Sentry integration, you can now access logs from Cublocks installations **anywhere in the world**, including China. All errors, warnings, and debug context are automatically uploaded to your Sentry dashboard.

---

## 🎯 How It Works

### Automatic Log Capture

Every time a user experiences an error or warning, the app automatically:

1. **Captures the log message** with full context
2. **Collects last 100 breadcrumbs** (previous logs/actions)
3. **Uploads to Sentry** with:
   - Device info (OS, app version)
   - User actions (button clicks, navigation)
   - Network requests
   - Full error stack trace
   - Anonymous device ID

### What Gets Sent to Sentry

#### ✅ CAPTURED:
- ❌ **Errors** (`logger.error()`) → Sent immediately
- ⚠️ **Warnings** (`logger.warn()`) → Sent immediately
- 🔍 **Info/Debug logs** → Captured as breadcrumbs (context only)
- 📍 **User actions** → Button clicks, navigation, file operations
- 🌐 **Network activity** → Serial port connections, API calls
- 💻 **System info** → OS, CPU, memory, app version

#### 🔒 NEVER CAPTURED (Privacy Protected):
- ❌ Student/teacher names
- ❌ Email addresses
- ❌ IP addresses
- ❌ File paths with usernames
- ❌ Personally identifiable information (PII)

---

## 📊 Accessing Logs

### Option 1: Sentry Dashboard (Recommended)

**Setup** (One-time):
1. Go to [sentry.io](https://sentry.io)
2. Create account or log in
3. Add your `SENTRY_DSN` to `.env` file
4. Set `NODE_ENV=production` to enable

**Viewing Logs**:
```
https://sentry.io/organizations/your-org/issues/
```

**What You'll See**:
- 📈 **Error graphs** - Frequency over time
- 🔍 **Error details** - Full stack trace + context
- 🍞 **Breadcrumbs** - Last 100 actions before crash
- 👤 **User info** - Anonymous device ID, OS, app version
- 🌍 **Geographic data** - Country/region (not IP)
- 📊 **Trends** - Most common errors, affected users

**Example Breadcrumb Trail**:
```
[2025-12-10 14:23:01] [INFO] [renderer:splash] User clicked "Physical Computing"
[2025-12-10 14:23:02] [INFO] [main:ipc] Navigating to robotics route
[2025-12-10 14:23:03] [INFO] [renderer:serial-controls] Scanning for ports
[2025-12-10 14:23:05] [WARN] [main:ipc] No serial ports found
[2025-12-10 14:23:07] [ERROR] [renderer:serial-controls] Connection failed: Port not found
                                                           ☝️ This error uploaded to Sentry
```

### Option 2: Manual Log Export (Fallback)

If Sentry is blocked in China, users can manually export logs:

**Log File Locations**:
- **Windows**: `C:\Users\<username>\AppData\Roaming\cublocks\logs\`
- **macOS**: `~/Library/Application Support/cublocks/logs/`
- **Linux**: `~/.config/cublocks/logs/`

**Files Available**:
- `combined.log` - All logs (info + warnings + errors)
- `error.log` - Only errors
- `renderer.log` - UI-specific logs

**How to Get Logs**:
1. Ask user to navigate to log folder
2. Zip the entire `logs/` folder
3. Email to support team
4. Or use remote desktop (TeamViewer/AnyDesk)

---

## 🔧 Configuration

### Environment Variables (.env)

```bash
# Sentry Configuration
SENTRY_DSN=https://your-sentry-dsn@sentry.io/project-id
SENTRY_ENVIRONMENT=production
NODE_ENV=production

# Log Level (optional)
LOG_LEVEL=INFO  # Options: DEBUG, INFO, WARN, ERROR
```

### Disable Sentry (Development)

```bash
NODE_ENV=development  # Sentry won't initialize
```

### Test Sentry Integration

Use the built-in test utilities:

```javascript
// In DevTools console (Ctrl+Shift+I)
window.sentryTests.runAllSafeTests();
```

This will:
1. Trigger a test error
2. Send to Sentry
3. Verify breadcrumbs are captured
4. Show success message

---

## 📱 Real-World Example: China Deployment

**Scenario**: App crashes in Beijing school

**What Happens**:
1. ✅ User's app crashes
2. ✅ Error + last 100 logs auto-uploaded to Sentry
3. ✅ You receive email notification: "New error in China"
4. ✅ Open Sentry dashboard
5. ✅ See exact error with full context:
   ```
   Error: Serial port COM3 not responding
   
   Breadcrumbs (last 5):
   - [INFO] User connected to COM3
   - [INFO] Sent Python code to device
   - [WARN] No response after 5 seconds
   - [WARN] Retrying connection...
   - [ERROR] Port timeout - device not responding
   
   Device: Windows 10, Cublocks v1.0.0
   Location: China (Beijing region)
   First seen: 2 minutes ago
   Affected users: 1
   ```

6. ✅ You know **exactly** what happened without talking to user!

---

## 🚀 Best Practices

### For Development

```javascript
// Use appropriate log levels
logger.debug('Detailed debugging info');  // Only in dev mode
logger.info('Normal operation');          // General info
logger.warn('Something unusual');         // Potential issue
logger.error('Something broke');          // Critical error
```

### For Production

1. **Set log level to INFO** (not DEBUG - too much data)
2. **Monitor Sentry weekly** for new error patterns
3. **Set up alerts** for critical errors
4. **Review breadcrumbs** to understand user journey

### For China Deployments

1. ✅ **Sentry works in China** (uses global CDN)
2. ✅ **Fallback**: Manual log export if network blocked
3. ✅ **Privacy**: No PII captured (GDPR/COPPA compliant)
4. ✅ **Anonymous**: Device ID only, no user identification

---

## 🔍 Debugging Common Issues

### "Logs not appearing in Sentry"

**Check**:
1. `NODE_ENV=production` in `.env`
2. `SENTRY_DSN` configured correctly
3. Internet connection available
4. Sentry project active

**Test**:
```javascript
// Force an error to test
const logger = require('./src/common/logger').getLogger('test');
logger.error('Test error for Sentry');
```

### "Too many events, hitting rate limit"

**Solution**: Adjust sample rate in `sentry.js`:
```javascript
tracesSampleRate: 0.5,  // Capture 50% instead of 100%
```

### "Privacy concern - too much data"

**Already handled**! We:
- ✅ Strip IP addresses
- ✅ Remove usernames from file paths
- ✅ Mask student/teacher names
- ✅ No email/phone collection
- ✅ GDPR/COPPA/FERPA compliant

---

## 📞 Support Workflow

### When User Reports Bug

**Old Way** (Before Sentry):
1. User: "It crashed"
2. You: "What were you doing?"
3. User: "I don't remember..."
4. You: "Can you reproduce it?"
5. User: "I tried but it works now..."
6. ❌ **No fix, bug unknown**

**New Way** (With Sentry):
1. User: "It crashed at 2:30pm"
2. You check Sentry → Find error from 2:30pm
3. See exact error + last 100 actions
4. Know root cause instantly
5. ✅ **Fix deployed in hours**

---

## 🎓 Summary

**What You Get**:
- ✅ **Remote log access** from anywhere (including China)
- ✅ **Automatic error reporting** with full context
- ✅ **Privacy-compliant** (no PII captured)
- ✅ **Real-time alerts** when errors occur
- ✅ **Historical data** to spot trends
- ✅ **User journey tracking** via breadcrumbs

**Setup Time**: Already done! ✅
**Cost**: Free tier covers most schools (up to 5,000 errors/month)
**Maintenance**: Zero - runs automatically

**Next Steps**:
1. Test Sentry: `window.sentryTests.runAllSafeTests()`
2. Deploy to production with `NODE_ENV=production`
3. Monitor Sentry dashboard for first week
4. Set up email alerts for critical errors
5. Profit! 🎉
