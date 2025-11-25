# Building Cublocks on Fedora Linux

This guide walks through building Cublocks (Linux packages) on a Fedora machine.

## Prerequisites

### 1. Install Node.js 18 (LTS)
```bash
# Install Node.js from NodeSource
sudo dnf install -y curl
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo dnf install -y nodejs

# Verify installation
node --version  # Should be v18.x.x
npm --version
```

### 2. Install Build Dependencies
```bash
# Install required development tools
sudo dnf install -y \
    git \
    gcc \
    gcc-c++ \
    make \
    python3 \
    rpm-build \
    fakeroot \
    dpkg \
    libusb-devel \
    systemd-devel

# Install additional libraries for Electron
sudo dnf install -y \
    libX11-devel \
    libxkbfile-devel \
    libsecret-devel
```

## Clone and Setup

### 1. Clone the Repository
```bash
cd ~
git clone https://github.com/theCubeAfrica/CublocksV2.git
cd CublocksV2
```

### 2. Build Blockly
```bash
cd blockly-develop
npm ci
npm run package
cd ..
```

### 3. Build Scratch Editor
```bash
cd scratch-editor
npm install
npm run build
cd ..
```

### 4. Install Cublocks Dependencies
```bash
cd cublocks
npm install
```

## Building Linux Packages

### Build All Linux Packages (AppImage, DEB, RPM)
```bash
cd cublocks
npm run clean
npm run fetch
npm run build:linux
```

This will create in `cublocks/dist/`:
- `Cublocks-0.0.1.AppImage` (universal Linux)
- `Cublocks_0.0.1_amd64.deb` (Debian/Ubuntu)
- `Cublocks-0.0.1.x86_64.rpm` (Fedora/RHEL/CentOS) ⭐

### Build Time
- First build: ~5-10 minutes (downloads dependencies)
- Subsequent builds: ~2-3 minutes

## Testing the Build

### Install and Run the RPM Package (Fedora)
```bash
cd cublocks/dist
sudo dnf install -y ./Cublocks-0.0.1.x86_64.rpm

# Run Cublocks
cublocks
```

### Or Run the AppImage (No Installation)
```bash
cd cublocks/dist
chmod +x Cublocks-0.0.1.AppImage
./Cublocks-0.0.1.AppImage
```

## Development Builds

### Quick Development Build (Faster, No Packaging)
```bash
cd cublocks
npm run build:dir  # Creates unpacked app in dist/linux-unpacked
./dist/linux-unpacked/cublocks  # Run directly
```

### Run in Development Mode
```bash
cd cublocks
npm start  # Opens Electron with hot reload
```

## Transferring Builds to Windows

If you built on Fedora but want to copy packages to Windows:

### Option 1: Using SCP/SFTP
```bash
# From Windows PowerShell (with OpenSSH installed)
scp user@fedora-machine:~/CublocksV2/cublocks/dist/*.{AppImage,deb,rpm} C:\Downloads\
```

### Option 2: Using Shared Folder (VM)
If Fedora is a VM, set up shared folders in your VM software:
- VirtualBox: Devices → Shared Folders
- VMware: VM → Settings → Options → Shared Folders

### Option 3: Using GitHub
```bash
# From Fedora
cd ~/CublocksV2/cublocks
git add dist/*.AppImage dist/*.deb dist/*.rpm
git commit -m "Add Linux builds"
git push

# From Windows
git pull
# Packages now in cublocks/dist/
```

### Option 4: Upload to GitHub Releases
```bash
# Install GitHub CLI on Fedora
sudo dnf install -y gh

# Login
gh auth login

# Create release with packages
cd ~/CublocksV2
gh release create v0.0.1 \
    cublocks/dist/*.AppImage \
    cublocks/dist/*.deb \
    cublocks/dist/*.rpm \
    --title "Cublocks v0.0.1" \
    --notes "Linux packages"
```

## Troubleshooting

### Error: `EACCES` permission denied
```bash
# Fix npm global permissions
mkdir ~/.npm-global
npm config set prefix '~/.npm-global'
echo 'export PATH=~/.npm-global/bin:$PATH' >> ~/.bashrc
source ~/.bashrc
```

### Error: `node-gyp` rebuild fails
```bash
# Ensure all build tools are installed
sudo dnf groupinstall -y "Development Tools"
sudo dnf install -y python3-devel
```

### Error: `serialport` native module issues
```bash
cd cublocks
npm run rebuild  # Rebuilds native modules for your system
```

### Error: Icon must be at least 256x256
```bash
cd cublocks/buildResources
# Verify icon size
file cubeicon.png  # Should show 256x256 or larger
```

### Build succeeds but app won't start
```bash
# Check dependencies
ldd dist/linux-unpacked/cublocks | grep "not found"

# Install missing libraries
sudo dnf install -y <missing-library>
```

## Performance Tips

### Speed Up Builds
```bash
# Use more CPU cores for npm
echo 'jobs=8' >> ~/.npmrc  # Adjust based on your CPU cores

# Skip unnecessary steps in development
cd cublocks
npm run compile  # Just compile, don't package
```

### Clean Build (If Something Breaks)
```bash
cd ~/CublocksV2

# Clean everything
rm -rf cublocks/node_modules cublocks/dist
rm -rf scratch-editor/node_modules
rm -rf blockly-develop/node_modules

# Rebuild from scratch
cd blockly-develop && npm ci && npm run package && cd ..
cd scratch-editor && npm install && npm run build && cd ..
cd cublocks && npm install && npm run build:linux
```

## System Requirements

### Minimum:
- Fedora 38+ (or RHEL 9+, CentOS Stream 9+)
- 4 GB RAM
- 10 GB free disk space
- Dual-core CPU

### Recommended:
- Fedora 39+ 
- 8 GB RAM
- 20 GB free disk space
- Quad-core CPU or better

## Next Steps

After building successfully:
1. Test all three package formats (AppImage, DEB, RPM)
2. Test on actual target systems (Ubuntu for DEB, Fedora for RPM)
3. Consider setting up GitHub Actions for automatic builds
4. Share packages with your users!

## Questions?

- Check `.github/workflows/build.yml` to see how GitHub Actions builds it
- See `cublocks/electron-builder.yaml` for packaging configuration
- Read `cublocks/README.md` for project-specific details
