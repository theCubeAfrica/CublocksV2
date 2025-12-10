# Telemetry Usage Guide

## Overview

Cublocks uses **PostHog** for privacy-first analytics across both main and renderer processes.

- **Main Process** (Node.js/Electron): `src/common/telemetry.js` (posthog-node)
- **Renderer Process** (React/Browser): `src/renderer/telemetry.js` (posthog-js)

## Quick Start

### Main Process (Node.js)

```javascript
const { trackEvent } = require('../../common/telemetry');

// Track device connection
trackEvent('device_connected', {
    port_type: 'windows',
    connection_time_ms: 1234
});

// Track code execution
trackEvent('code_executed', {
    code_length: 150,
    has_output: true,
    execution_time_ms: 500
});
```

### Renderer Process (React)

```javascript
import { trackRendererEvent } from './telemetry';

// Track Scratch project save
trackRendererEvent('scratch_project_saved', {
    sprite_count: 5,
    block_count: 42,
    project_size_kb: 256
});

// Track locale change
trackRendererEvent('locale_changed', {
    locale: 'zh-CN'
});

// Track feature usage
trackRendererEvent('extension_loaded', {
    extension_name: 'microbit',
    load_time_ms: 1200
});
```

## Event Naming Convention

Use **snake_case** for event names:
- ✅ `device_connected`
- ✅ `code_executed`
- ✅ `scratch_project_saved`
- ❌ `deviceConnected` (camelCase)
- ❌ `code-executed` (kebab-case)

## Properties Guidelines

### ✅ DO Track (Anonymous)
- **Counts**: block_count, sprite_count, device_count
- **Sizes**: code_length, file_size_kb, memory_usage_mb
- **Durations**: execution_time_ms, session_duration_ms
- **Categories**: device_type, platform, language_code
- **Success/Failure**: error_type, success_rate, timeout_count

### ❌ DON'T Track (PII)
- ❌ User names, emails, IPs
- ❌ School names, teacher names
- ❌ File paths (may contain usernames)
- ❌ Project names (may contain student names)
- ❌ Serial numbers (unique device identifiers)
- ❌ Geographic data more specific than country

## Example: Track Scratch Project Lifecycle

```javascript
// In src/renderer/ScratchDesktopGUIHOC.jsx
import { trackRendererEvent } from './telemetry';

class ScratchDesktopGUI extends React.Component {
    componentDidMount() {
        trackRendererEvent('scratch_gui_loaded', {
            load_time_ms: performance.now()
        });
    }
    
    handleProjectSave() {
        const vm = this.props.vm;
        trackRendererEvent('scratch_project_saved', {
            sprite_count: vm.runtime.targets.length,
            block_count: this.countBlocks(vm),
            has_custom_blocks: vm.runtime.getBlocksXML().includes('custom'),
        });
    }
    
    handleProjectLoad() {
        trackRendererEvent('scratch_project_loaded', {
            source: 'local_file'
        });
    }
}
```

## Example: Track Blockly Usage

```javascript
// In src/renderer/robotics.jsx (already implemented)
import { ipcRenderer } from 'electron';

function generateCode() {
    const generated = pythonGenerator.workspaceToCode(workspace);
    const topBlocks = workspace.getTopBlocks();
    
    // Track via IPC (main process handles it)
    ipcRenderer.send('track-event', {
        eventName: 'blockly_code_generated',
        properties: {
            code_length: generated.length,
            block_count: topBlocks.length,
        }
    });
}
```

## Configuration

### Environment Variables (.env)

```bash
# Enable/disable telemetry
ENABLE_TELEMETRY=true

# PostHog credentials (get from https://posthog.com)
POSTHOG_API_KEY=phc_YourAPIKeyHere
POSTHOG_HOST=https://us.i.posthog.com

# Only send events in production
NODE_ENV=production
```

### User Opt-Out

Users can disable telemetry by setting:
```bash
ENABLE_TELEMETRY=false
```

Or by editing `Settings → Privacy → Disable Analytics` (if implemented).

## Testing

### Development (Telemetry Disabled)
```bash
NODE_ENV=development npm start
# No events sent (logs show "Telemetry disabled (not production)")
```

### Production (Telemetry Enabled)
```bash
NODE_ENV=production POSTHOG_API_KEY=phc_xxx npm start
# Events sent to PostHog
```

### Verify Events in PostHog

1. Go to https://app.posthog.com
2. Click **Events** → **Live Events**
3. Run your app, trigger actions
4. See events appear in real-time

## Privacy Compliance

### GDPR (Europe)
- ✅ Anonymous device IDs (hashed)
- ✅ No PII collection
- ✅ User opt-out available
- ✅ Data retention: 90 days default

### COPPA (USA, Children <13)
- ✅ No names, emails, photos
- ✅ No age collection
- ✅ No behavioral tracking
- ✅ Parents can disable via ENABLE_TELEMETRY=false

### FERPA (USA, Schools)
- ✅ No student records
- ✅ No educational data
- ✅ No school names
- ✅ Only anonymous usage metrics

## Troubleshooting

### No events appearing in PostHog

1. **Check NODE_ENV**:
   ```bash
   echo $NODE_ENV  # Should be "production"
   ```

2. **Check API key**:
   ```bash
   echo $POSTHOG_API_KEY  # Should start with "phc_"
   ```

3. **Check logs**:
   ```bash
   # Main process logs
   cat ~/.config/cublocks/logs/main.log | grep telemetry
   
   # Renderer process logs (DevTools console)
   # Look for: "PostHog renderer initialized"
   ```

4. **Check firewall** (China/schools):
   - PostHog Cloud may be blocked
   - Use self-hosted PostHog instead
   - See: INVESTOR_ANALYTICS_SETUP.md → "Option 2: Self-Hosted"

### Events not showing device count

- Device count = unique `distinct_id` values
- Wait 24 hours for PostHog to process
- Check **Insights → Unique Users** chart

## Advanced Usage

### Track Performance Metrics

```javascript
// Track app startup time
const startTime = performance.now();
trackRendererEvent('app_startup_complete', {
    startup_time_ms: Math.round(performance.now() - startTime),
    memory_usage_mb: Math.round(performance.memory?.usedJSHeapSize / 1024 / 1024)
});
```

### Track Error Rates

```javascript
// Track serial connection failures
try {
    await connectToDevice();
    trackEvent('device_connected', { port_type: 'windows' });
} catch (error) {
    trackEvent('device_connection_failed', {
        error_type: error.message.includes('timeout') ? 'timeout' : 'other',
        port_type: 'windows'
    });
}
```

### Track Feature Adoption

```javascript
// Track which Blockly blocks are most used
const blockCounts = {};
workspace.getAllBlocks().forEach(block => {
    blockCounts[block.type] = (blockCounts[block.type] || 0) + 1;
});

trackRendererEvent('blockly_workspace_analyzed', {
    unique_block_types: Object.keys(blockCounts).length,
    most_used_block: Object.entries(blockCounts).sort((a, b) => b[1] - a[1])[0][0]
});
```

## Integration Points

Current telemetry integration points:

1. **src/main/index.js** - App lifecycle (launch/close)
2. **src/main/backend/ipc.js** - Device connections, code execution
3. **src/renderer/robotics.jsx** - Blockly code generation
4. **src/renderer/ScratchDesktopAppStateHOC.jsx** - Locale changes
5. **src/renderer/index.js** - Renderer lifecycle

To add more tracking, see the examples above and add calls to:
- `trackEvent()` in main process
- `trackRendererEvent()` in renderer process
- `ipcRenderer.send('track-event', {...})` in renderer (forwarded to main)

## Support

- PostHog Docs: https://posthog.com/docs
- Cublocks Analytics Setup: `INVESTOR_ANALYTICS_SETUP.md`
- Privacy Policy: `docs/PRIVACY.md` (TODO)
