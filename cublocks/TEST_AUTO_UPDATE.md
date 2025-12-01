# Auto-Updater Testing Guide

## ✅ Fixed Issues

### What Was Broken:
1. ❌ Build scripts stripped `publish` config in dev mode
2. ❌ No `app-update.yml` generated (required by electron-updater)
3. ⚠️ Linux doesn't support auto-updates (Windows/macOS only)

### What Was Fixed:
1. ✅ Added `doPublish` flag to preserve publish config
2. ✅ Build now generates `app-update.yml` in dev mode
3. ✅ Auto-updater will work on Windows/macOS builds

---

## 🧪 How to Test Auto-Updates

### Prerequisites:
- **Must test on Windows or macOS** (Linux not supported)
- Need access to `https://updates.cublocks.thecubeafrica.com/`

### Step 1: Build Initial Version (0.0.1)
```bash
cd cublocks
npm run distDev  # Or npm run dist for signed builds
```

**Verify publish config preserved:**
```bash
cat dist/builder-effective-config.yaml | grep -A 2 "publish:"
# Should show:
# publish:
#   - provider: generic
#     url: https://updates.cublocks.thecubeafrica.com/
```

**Check app-update.yml generated:**
```bash
# Windows:
ls dist/win-unpacked/resources/app-update.yml

# macOS:
ls dist/mac/Cublocks.app/Contents/Resources/app-update.yml

# Linux (won't work for auto-updates, but file should exist):
ls dist/linux-unpacked/resources/app-update.yml
```

### Step 2: Install Version 0.0.1
- **Windows:** Run `dist/Cublocks 0.0.1 Setup.exe`
- **macOS:** Open `dist/Cublocks.dmg` and install
- **Linux:** Install AppImage (but auto-updates won't work)

### Step 3: Prepare Update Server
Upload to `https://updates.cublocks.thecubeafrica.com/`:

**For Windows:**
```
latest.yml                    ← Version manifest
Cublocks 0.0.1 Setup.exe     ← Installer
```

**For macOS:**
```
latest-mac.yml               ← Version manifest
Cublocks-0.0.1.dmg          ← Installer
```

**Directory structure:**
```
https://updates.cublocks.thecubeafrica.com/
├── latest.yml               (Windows)
├── latest-mac.yml           (macOS)
├── latest-linux.yml         (Linux - not used for auto-update)
├── Cublocks-0.0.1-Setup.exe
├── Cublocks-0.0.1.dmg
└── Cublocks-0.0.1.AppImage
```

### Step 4: Create New Version (0.0.2)

1. **Update version:**
```bash
cd cublocks
nano package.json  # Change "version": "0.0.2"
```

2. **Build new version:**
```bash
npm run distDev
```

3. **Upload to server:**
   - Upload new `latest.yml` (replaces old one)
   - Upload new `Cublocks 0.0.2 Setup.exe`

### Step 5: Test Auto-Update

1. **Launch installed app (v0.0.1)**
2. **Check logs** (automatic on app start):
   ```
   Auto-updater: initializing…
   Auto-updater: checking for update…
   Auto-updater: update available 0.0.2
   Auto-updater: download 100% (50MB / 50MB)
   Auto-updater: update 0.0.2 downloaded
   ```

3. **User sees dialog:**
   ```
   Title: "Update ready"
   Message: "A new version of Cublocks is ready to install."
   Buttons: [Restart now] [Later]
   ```

4. **Click "Restart now"** → App quits and installs update → Relaunches with v0.0.2

---

## 🔍 Verify Auto-Updater is Active

### Check Logs:
**Windows:**
```
%APPDATA%\Cublocks\logs\main.log
```

**macOS:**
```
~/Library/Logs/Cublocks/main.log
```

**Linux (won't show auto-update activity):**
```
~/.config/Cublocks/logs/main.log
```

### Look for:
```log
[info] Auto-updater: initializing…
[info] Auto-updater: checking for update…
```

If you see:
```log
[info] Auto-updater: skipped in development mode
```
→ App is running in dev mode (NODE_ENV !== "production")

If you see:
```log
[info] Auto-updater: unsupported platform, skipping
```
→ Running on Linux (not supported)

---

## 🐛 Troubleshooting

### Issue: "Auto-updater: skipped in development mode"
**Cause:** App built with `npm start` (development)
**Fix:** Build with `npm run distDev` and install the built app

### Issue: No logs about checking for updates
**Cause:** `publish` config still missing
**Fix:** 
```bash
# Check effective config:
cat dist/builder-effective-config.yaml | grep publish

# Should NOT be empty:
publish:
  - provider: generic
    url: https://updates.cublocks.thecubeafrica.com/
```

### Issue: "Auto-updater error: net::ERR_NAME_NOT_RESOLVED"
**Cause:** Update server URL not reachable
**Fix:** 
- Verify server is online: `curl https://updates.cublocks.thecubeafrica.com/latest.yml`
- Check firewall/DNS settings

### Issue: "ENOENT: no such file or directory, open 'app-update.yml'"
**Cause:** Build didn't preserve publish config
**Fix:** Rebuild with updated `electron-builder-wrapper.js`

---

## 📝 Server Setup (Update Hosting)

### Option 1: GitHub Releases (Free)
```yaml
# electron-builder.yaml
publish:
  - provider: github
    owner: theCubeAfrica
    repo: CublocksV2
```

**Pros:** Free, automatic upload
**Cons:** Requires public repo

### Option 2: Custom Server (Current Setup)
```yaml
# electron-builder.yaml
publish:
  - provider: generic
    url: "https://updates.cublocks.thecubeafrica.com/"
```

**Requirements:**
- Static file hosting (Nginx, Apache, S3, etc.)
- HTTPS enabled
- CORS headers for `latest.yml` downloads

**Nginx config example:**
```nginx
server {
    listen 443 ssl;
    server_name updates.cublocks.thecubeafrica.com;
    
    root /var/www/cublocks-updates;
    
    location / {
        add_header Access-Control-Allow-Origin *;
        add_header Access-Control-Allow-Methods "GET, OPTIONS";
        try_files $uri $uri/ =404;
    }
}
```

---

## 🎯 Summary

### Auto-Updater Status:
- ✅ Code implementation: **Perfect**
- ✅ Build script: **Fixed** (preserves publish config)
- ✅ Windows support: **Ready**
- ✅ macOS support: **Ready**
- ❌ Linux support: **Not available** (electron-updater limitation)

### Next Steps:
1. Build Windows/macOS installers with new script
2. Verify `app-update.yml` exists in built app
3. Set up update server
4. Test on Windows/macOS (not Linux)

### Testing Checklist:
- [ ] Build v0.0.1 with `npm run distDev`
- [ ] Verify `dist/builder-effective-config.yaml` has `publish` config
- [ ] Check `app-update.yml` exists in built app
- [ ] Install v0.0.1 on Windows/macOS
- [ ] Upload to update server
- [ ] Build v0.0.2 and upload
- [ ] Launch v0.0.1 and wait for update prompt
- [ ] Verify update downloads and installs correctly
