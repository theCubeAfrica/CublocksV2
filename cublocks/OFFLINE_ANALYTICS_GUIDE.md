# Offline-First Analytics for Cublocks

## 🎯 Problem Solved

**Your Requirement:** Software must work 100% offline (schools/remote areas with no internet)  
**Investor Need:** Usage statistics and growth metrics

**Solution:** Offline-first analytics with local storage and opportunistic sync

---

## 📦 How It Works

### 1. **Local Storage (Always Works)**

All events are **immediately saved to local JSON files**:
```
~/.config/cublocks/telemetry/
├── events_2025-12-10.json    # Today's events
├── events_2025-12-09.json    # Yesterday's events
├── synced/                    # Successfully synced (archived)
│   └── events_2025-12-08.json
└── investor_export/           # Manual exports
    ├── cublocks_analytics_1733875200000.csv
    └── summary_1733875200000.txt
```

**Benefits:**
- ✅ Works 100% offline
- ✅ No internet required for core functionality
- ✅ Never loses data (saved immediately)
- ✅ Manual export via USB/email

### 2. **Opportunistic Sync (When Online)**

If internet connection is available:
- Checks connectivity every 5 minutes
- Syncs local events to PostHog automatically
- Archives synced files (keeps local copy)
- **Never blocks app operation**

```javascript
// Background sync (non-blocking)
setTimeout(() => syncLocalEvents(), 30000);  // Try after 30s
setInterval(() => syncLocalEvents(), 5 * 60 * 1000);  // Retry every 5min
```

### 3. **Internet Detection**

```javascript
async function checkInternetConnection() {
    try {
        await dns.lookup('google.com');
        return true;
    } catch (error) {
        return false;  // Offline - skip sync
    }
}
```

---

## 📊 For Investors: Getting Statistics

### Option 1: Automated (When Internet Available)

**Setup:** Configure PostHog once (requires internet)

1. Sign up at https://posthog.com
2. Add API key to `.env`:
   ```bash
   POSTHOG_API_KEY=phc_YourKeyHere
   POSTHOG_HOST=https://us.i.posthog.com
   ```
3. App syncs automatically when online
4. View dashboard at https://posthog.com

**Best for:** Schools with intermittent internet, cloud deployments

---

### Option 2: Manual Export (100% Offline)

**No internet required!** Export analytics to USB/email:

#### Step 1: Export Data

In Cublocks app, open Developer Menu (if implemented) or use IPC:
```javascript
// From renderer
const result = await ipcRenderer.invoke('export-analytics');
// Opens folder with CSV + summary report
```

Or manually navigate to:
```bash
# Linux
~/.config/cublocks/telemetry/investor_export/

# Windows
C:\Users\<Username>\AppData\Roaming\cublocks\telemetry\investor_export\

# macOS
~/Library/Application Support/cublocks/telemetry/investor_export/
```

#### Step 2: Get Files

Two files are generated:

**1. `cublocks_analytics_<timestamp>.csv`**
```csv
Event,Timestamp,Platform,App Version,Properties
"app_launched","2025-12-10T10:00:00Z","linux","0.0.1","{...}"
"device_connected","2025-12-10T10:05:23Z","linux","0.0.1","{...}"
"code_executed","2025-12-10T10:10:45Z","linux","0.0.1","{...}"
```

**2. `summary_<timestamp>.txt`**
```
CUBLOCKS ANALYTICS SUMMARY
Generated: 2025-12-10T12:00:00Z

OVERVIEW
========
Total Events: 1,234
Unique Devices: 145
Date Range: 2025-12-01 - 2025-12-10
Days Active: 10

EVENT BREAKDOWN
===============
app_launched: 234
device_connected: 189
code_executed: 567
blockly_code_generated: 244

PLATFORM DISTRIBUTION
=====================
linux: 456 events
win32: 678 events
darwin: 100 events

INVESTOR METRICS
================
Daily Active Devices (approx): 15
Device Connections: 189
Code Executions: 567
Blockly Code Generated: 244
Success Rate: 94.5%
```

#### Step 3: Deliver to Investors

**Option A:** Copy to USB drive and hand-deliver  
**Option B:** Email CSV + summary files  
**Option C:** Upload to shared folder (Google Drive, Dropbox)

---

## 🏫 Deployment Scenarios

### Scenario 1: School with No Internet (100% Offline)

**Setup:**
```bash
# .env file (no PostHog API key needed)
NODE_ENV=production
ENABLE_TELEMETRY=true
# POSTHOG_API_KEY=  (leave empty)
```

**Data Collection:**
- ✅ Events saved to local JSON files
- ✅ App works normally
- ✅ No internet checks or failures

**Monthly Report:**
1. Teacher plugs in USB drive
2. Copies files from `telemetry/investor_export/`
3. Sends USB to headquarters
4. HQ uploads to central dashboard

---

### Scenario 2: School with Intermittent Internet

**Setup:**
```bash
# .env file (with PostHog API key)
NODE_ENV=production
ENABLE_TELEMETRY=true
POSTHOG_API_KEY=phc_YourKeyHere
POSTHOG_HOST=https://us.i.posthog.com
```

**Data Collection:**
- ✅ Events saved locally (works offline)
- ✅ Syncs to PostHog when internet available
- ✅ No manual intervention needed

**Monthly Report:**
- View PostHog dashboard directly
- Or export local files as backup

---

### Scenario 3: Remote Area (Manual Collection)

**Setup:**
```bash
# .env file (no internet)
NODE_ENV=production
ENABLE_TELEMETRY=true
```

**Data Collection:**
- ✅ Events saved locally
- ✅ Works for months without internet

**Quarterly Report:**
1. Field worker visits school
2. Connects laptop, copies telemetry files
3. Returns to HQ with collected data
4. HQ imports into central analytics

---

## 🔧 Implementation Details

### Event Storage Format

Each daily file (`events_2025-12-10.json`):
```json
[
  {
    "distinctId": "a1b2c3d4e5f6g7h8",
    "event": "app_launched",
    "properties": {
      "platform": "linux",
      "app_version": "0.0.1",
      "timestamp": "2025-12-10T10:00:00.000Z",
      "device_id": "a1b2c3d4e5f6g7h8"
    },
    "timestamp": 1733832000000
  },
  {
    "distinctId": "a1b2c3d4e5f6g7h8",
    "event": "device_connected",
    "properties": {
      "port_type": "unix",
      "platform": "linux",
      "app_version": "0.0.1",
      "timestamp": "2025-12-10T10:05:23.000Z",
      "device_id": "a1b2c3d4e5f6g7h8"
    },
    "timestamp": 1733832323000
  }
]
```

### Sync Behavior

```javascript
// Sync attempts (non-blocking)
1. App startup: Wait 30s, then try sync
2. Every 5 minutes: Check internet + sync if available
3. App shutdown: Final sync attempt (5s timeout)

// If sync fails:
- Events remain in local storage
- App continues normally
- Retry on next interval
```

---

## 📈 Aggregating Data from Multiple Schools

### Central Collection System

**Option 1: Manual USB Collection**
```bash
# Collect from each school
school1/telemetry/events_*.json
school2/telemetry/events_*.json
school3/telemetry/events_*.json

# Merge into single database
node scripts/merge-analytics.js school1 school2 school3
```

**Option 2: Cloud Sync (Intermittent Internet)**
- Schools sync when internet available
- All data appears in single PostHog dashboard
- Real-time global statistics

**Option 3: Hybrid Approach**
- Schools with internet: Auto-sync to PostHog
- Schools without internet: Manual USB collection
- HQ imports USB data into PostHog manually

---

## 🎯 Investor Dashboard (Example)

Once data is collected (manual or auto-sync), create PostHog dashboard:

**Metrics to Show:**

1. **Global Reach**
   - Total Unique Devices: 10,500
   - Active Countries: 23
   - Schools/Locations: 145

2. **Growth Trends**
   - Daily Active Users: Graph (last 90 days)
   - Monthly Active Users: 3,200 → 4,650 (+45%)
   - New Devices This Month: 1,450

3. **Engagement**
   - Average Session Duration: 27 minutes
   - Code Executions per Day: 12,000
   - Blockly Usage: 78% of users

4. **Success Metrics**
   - Device Connection Success Rate: 94.5%
   - Code Execution Success Rate: 91.2%
   - Feature Adoption: 67% use both Scratch + Physical Computing

---

## 🚀 Quick Start for Developers

### Test Offline Mode

```bash
# Disconnect internet
sudo ifconfig eth0 down  # or turn off WiFi

# Run app
npm start

# Events still saved locally!
ls ~/.config/Electron/telemetry/
```

### Test Manual Export

```javascript
// In DevTools console (renderer)
const result = await require('electron').ipcRenderer.invoke('export-analytics');
console.log(result);
// { success: true, csvPath: '/path/to/csv', summaryPath: '/path/to/summary' }
```

### Test Sync (When Online)

```javascript
// In DevTools console (renderer)
const result = await require('electron').ipcRenderer.invoke('sync-analytics');
console.log(result);
// { success: true, message: 'Analytics synced successfully' }
```

---

## 🔒 Privacy Compliance (Offline Mode)

**Local storage is GDPR/COPPA/FERPA compliant:**
- ✅ Anonymous device IDs (hashed machine IDs)
- ✅ No PII (names, emails, IPs, schools)
- ✅ User can delete files manually
- ✅ Opt-out via `ENABLE_TELEMETRY=false`

**If syncing to PostHog:**
- PostHog is GDPR compliant
- Data stored in EU (if using EU endpoint)
- Can configure data retention (30/60/90 days)

---

## 📋 Summary

| Feature | Offline Mode | Online Mode | Hybrid Mode |
|---------|--------------|-------------|-------------|
| **Works without internet** | ✅ | ✅ | ✅ |
| **Local event storage** | ✅ | ✅ | ✅ |
| **Auto-sync to PostHog** | ❌ | ✅ | ✅ (when available) |
| **Manual CSV export** | ✅ | ✅ | ✅ |
| **Real-time dashboard** | ❌ | ✅ | ✅ (when synced) |
| **USB/email delivery** | ✅ | ✅ | ✅ |
| **Best for** | Remote areas | Always online | Intermittent internet |

---

## 🎉 Result

**You get:** Usage statistics for investors  
**Users get:** App that works 100% offline  
**No compromise:** Both requirements met! 🚀
