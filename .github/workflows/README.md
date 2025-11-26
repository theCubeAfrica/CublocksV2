# GitHub Actions Workflows

This directory contains automated build workflows for Cublocks.

## Workflows

### 1. `build.yml` - Continuous Integration
**Triggers**: Push to main/master/develop branches, Pull Requests, or Manual trigger

**What it does**:
- Builds Cublocks for Linux (Ubuntu), Windows, and macOS
- Runs on every commit to main branches
- Can be triggered manually from GitHub Actions tab
- Uploads build artifacts (installers) for 30 days

**Build outputs**:
- **Linux**: `.AppImage`, `.deb`, `.rpm` packages
- **Windows**: `.exe` installer (unsigned for dev/testing)
- **macOS**: `.dmg` installer

### 2. `release.yml` - Production Releases
**Triggers**: Push tags matching `v*` (e.g., `v0.0.1`, `v1.0.0`)

**What it does**:
- Builds production-ready packages for all platforms
- Creates a GitHub Release (draft mode)
- Automatically attaches all installers to the release
- Generates release notes from commits

**How to create a release**:
```bash
# Tag the version
git tag -a v0.0.1 -m "Release v0.0.1"

# Push the tag to GitHub
git push origin v0.0.1

# GitHub Actions will automatically build and create the release
```

## Manual Triggering

### From GitHub Web UI:
1. Go to your repository on GitHub
2. Click "Actions" tab
3. Select "Build Cublocks" workflow
4. Click "Run workflow" button
5. Select branch and click "Run workflow"

### Using GitHub CLI:
```bash
# Trigger build workflow
gh workflow run build.yml

# Check status
gh run list --workflow=build.yml
```

## Downloading Build Artifacts

### After build completes:
1. Go to Actions tab on GitHub
2. Click on the completed workflow run
3. Scroll to "Artifacts" section at bottom
4. Download:
   - `linux-packages` - Contains AppImage, DEB, RPM
   - `windows-installer` - Contains EXE installer
   - `macos-installer` - Contains DMG

### From GitHub Releases:
1. Go to "Releases" on your repository
2. Find your release (will be in Draft mode)
3. Edit release, add description, and publish
4. Users can download installers directly from release page

## Troubleshooting

### Build fails on Linux:
- Check that `buildResources/cubeicon.png` is at least 256x256
- Verify `electron-builder.yaml` Linux configuration

### Build fails on Windows:
- Windows builds are unsigned (dev mode) - this is normal
- Code signing requires CSC_LINK certificate

### Build fails on macOS:
- macOS builds are unsigned (dev mode) - this is normal
- Code signing requires Apple Developer certificates

### Node version issues:
- Workflows use Node.js 18 (LTS)
- Update `node-version` in workflow files if needed

## Local Testing

Before pushing, you can test builds locally:

```bash
# Linux packages (requires Linux or WSL2)
cd cublocks
npm run build:linux

# Windows installer
cd cublocks
npm run mvp

# Quick dev build (any platform)
cd cublocks
npm run build:dev
```

## Cost

GitHub Actions is **FREE** for public repositories:
- Unlimited build minutes
- Parallel builds across all 3 platforms
- Artifact storage included

For private repositories:
- 2,000 free minutes/month
- Each build takes ~10-15 minutes total (parallel)
- More than enough for typical development

## Notes

- All builds use unsigned code (dev mode) - perfect for testing
- Production releases would need code signing certificates
- Artifacts are kept for 30 days automatically
- Draft releases let you review before publishing
