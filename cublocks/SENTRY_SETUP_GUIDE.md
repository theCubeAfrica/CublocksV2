# Setting Up Sentry for Cublocks Crash Reporting

## 🎯 What is Sentry?

Sentry is a crash reporting service that automatically captures errors in production and gives you:
- Stack traces with line numbers
- User context (OS, app version)
- Frequency of crashes
- Ability to mark issues as resolved

**Free Tier**: 5,000 errors/month (more than enough for school deployments)

---

## 📝 Step-by-Step Setup Guide

### 1. Create a Sentry Account

1. Go to **https://sentry.io**
2. Click **"Get Started"** (top right)
3. Sign up with:
   - Email + Password, OR
   - GitHub account (recommended for developers)

### 2. Create a New Project

After signing up, you'll be on the dashboard:

1. Click **"Create Project"** or the **+** icon
2. **Select Platform**: Choose **"Electron"**
3. **Alert Frequency**: Choose "Alert me on every new issue" (recommended for small teams)
4. **Project Name**: Enter `cublocks` (or `cublocks-production`)
5. Click **"Create Project"**

### 3. Get Your DSN (Data Source Name)

After creating the project:

1. You'll see a setup page with code snippets
2. **Find the DSN** - it looks like:
   ```
   https://abc123def456@o123456.ingest.sentry.io/7890123
   ```
3. **Copy this DSN** - you'll need it next

### 4. Configure Cublocks with Your DSN

#### Option A: Using .env file (Recommended for Development/Testing)

```bash
cd /home/paschaljoseph/Videos/DevOps/CublocksV2/cublocks

# Copy the example file
cp .env.example .env

# Edit the .env file
nano .env
```

Add your DSN:
```bash
SENTRY_DSN=https://abc123def456@o123456.ingest.sentry.io/7890123
SENTRY_ENVIRONMENT=production
```

Save and exit (Ctrl+O, Enter, Ctrl+X in nano)

#### Option B: Environment Variables (Recommended for Production Builds)

When building for production:

```bash
# Linux/Mac
export SENTRY_DSN="https://abc123def456@o123456.ingest.sentry.io/7890123"
export SENTRY_ENVIRONMENT="production"
npm run dist

# Windows (PowerShell)
$env:SENTRY_DSN="https://abc123def456@o123456.ingest.sentry.io/7890123"
$env:SENTRY_ENVIRONMENT="production"
npm run dist
```

### 5. Test Sentry Integration

#### Test in Production Mode

```bash
cd /home/paschaljoseph/Videos/DevOps/CublocksV2/cublocks

# Set NODE_ENV to production to enable Sentry
NODE_ENV=production npm start
```

**Important**: Sentry only works in production mode (`NODE_ENV=production`). In development, you'll see:
```
[Sentry] Skipped (not production environment)
```

#### Trigger a Test Crash

To verify Sentry is working, you can add this temporary code to test:

**In `src/main/index.js`**, add after `initSentry()`:

```javascript
// TEMPORARY: Test Sentry (remove after testing)
if (process.env.NODE_ENV === 'production' && process.argv.includes('--test-sentry')) {
    setTimeout(() => {
        throw new Error('Sentry test error - this is intentional');
    }, 3000);
}
```

Then run:
```bash
NODE_ENV=production npm start -- --test-sentry
```

The app will crash after 3 seconds, and you should see the error in Sentry within 1-2 minutes.

### 6. View Errors in Sentry Dashboard

1. Go to **https://sentry.io**
2. Click on your **"cublocks"** project
3. Click **"Issues"** in the left sidebar
4. You should see your test error appear

**What you'll see:**
- Error message
- Stack trace
- OS and app version
- Time of crash
- How many users affected

---

## 🔒 Privacy & GDPR Compliance

The Sentry integration in Cublocks is **privacy-friendly** by default:

✅ **What we DON'T send:**
- Student names
- Project content
- File paths with usernames
- IP addresses
- Email addresses

✅ **What we DO send:**
- Error message and stack trace
- Operating system (Windows/Mac/Linux)
- App version
- Filename (not full path)

This is configured in `src/common/sentry.js` with the `beforeSend` hook.

---

## 📊 Monitoring Crashes

### Daily Workflow

1. **Morning**: Check Sentry dashboard for new issues
2. **Investigate**: Click on issues to see stack traces
3. **Fix**: Update code to fix the bug
4. **Mark Resolved**: Mark the issue as resolved in Sentry

### Email Alerts

Sentry will email you when:
- New error occurs
- Error happens multiple times
- Error affects many users

**Configure alerts**:
1. Go to **Project Settings** → **Alerts**
2. Adjust alert rules as needed

### Release Tracking

When you release a new version:

1. Update `version` in `package.json`
2. Sentry will automatically track which version has which errors
3. You can see if a new release introduced bugs

---

## 🚀 Production Deployment Checklist

Before deploying to schools:

- [ ] Sentry DSN configured in build environment
- [ ] Tested crash reporting with intentional error
- [ ] Verified errors appear in Sentry dashboard
- [ ] Email alerts configured
- [ ] Privacy policy mentions crash reporting (optional but recommended)

---

## 💰 Cost & Limits

**Free Tier**:
- 5,000 errors/month
- 1 GB of stored attachments
- 30-day error retention
- 1 team member

**If you exceed limits**:
- Sentry will still capture errors, but might sample (not capture all)
- Upgrade to **Team plan** ($26/month) for 50,000 errors

**For Cublocks**: Free tier should be plenty unless you deploy to 100+ schools.

---

## 🛠️ Advanced Configuration

### Multiple Environments

Track staging vs production separately:

```bash
# Staging build
SENTRY_DSN="your-dsn"
SENTRY_ENVIRONMENT="staging"
npm run dist

# Production build
SENTRY_DSN="your-dsn"
SENTRY_ENVIRONMENT="production"
npm run dist
```

In Sentry dashboard, you can filter by environment.

### Disable Sentry Temporarily

```bash
# Just don't set SENTRY_DSN
unset SENTRY_DSN
npm run dist
```

Or in `.env`:
```bash
SENTRY_DSN=
```

---

## ❓ Troubleshooting

### "Sentry not initialized" in logs

**Cause**: Running in development mode or DSN not set

**Solution**: 
```bash
NODE_ENV=production npm start
```

### No errors appearing in Sentry

**Checklist**:
1. Is `NODE_ENV=production`?
2. Is `SENTRY_DSN` set correctly?
3. Is the DSN valid? (Check Sentry project settings)
4. Did you trigger an actual error?
5. Wait 2-3 minutes - Sentry has slight delay

### Too many errors captured

**Solution**: Adjust sample rate in `src/common/sentry.js`:

```javascript
Sentry.init({
    dsn: process.env.SENTRY_DSN,
    tracesSampleRate: 0.5,  // Capture 50% of errors
    // ...
});
```

---

## 📚 Resources

- **Sentry Docs**: https://docs.sentry.io/platforms/javascript/guides/electron/
- **Sentry Dashboard**: https://sentry.io
- **Pricing**: https://sentry.io/pricing/

---

## ✅ Summary

**What you did**:
1. ✅ Installed `@sentry/electron` package
2. ✅ Created `src/common/sentry.js` with privacy-safe config
3. ✅ Integrated Sentry into `src/main/index.js`
4. ✅ Created `.env.example` for DSN configuration
5. ✅ Updated `.gitignore` to protect `.env` file

**What you need to do**:
1. Sign up for Sentry at https://sentry.io
2. Create an Electron project
3. Copy your DSN
4. Add it to `.env` or environment variables
5. Test in production mode
6. Deploy to schools

**Result**: When the app crashes in production, you get instant notifications with stack traces instead of confused teacher emails.

---

**Ready to ship!** 🚀
