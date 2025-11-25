/*const { execSync } = require('child_process');
const fs = require('fs');
const os = require('os');

console.log('System info:', {
  arch: process.arch,
  platform: process.platform,
  osArch: os.arch(),
  osType: os.type()
});

if (process.platform === 'linux' && (process.arch === 'arm64' || os.arch() === 'arm64')) {
  console.log('Configuring for ARM64 build...');
  
  const npmrcContent = `target_arch=arm64
target_platform=linux
disturl=https://electronjs.org/headers
runtime=electron
cache=/tmp/.npm
build_from_source=true`;
  
  fs.writeFileSync('.npmrc', npmrcContent);
  
  // Clear cached builds
  execSync('rm -rf node_modules/@serialport/bindings-cpp/build', { stdio: 'inherit' });
  
  try {
    execSync('npx @electron/rebuild --arch=arm64 --force', { 
      stdio: 'inherit',
      env: { 
        ...process.env, 
        TARGET_ARCH: 'arm64',
        npm_config_target_arch: 'arm64',
        ELECTRON_REBUILD_ARCH: 'arm64'
      }
    });
  } catch (error) {
    console.error('ARM64 rebuild failed');
    process.exit(1);
  }
} else {
  execSync('npx @electron/rebuild', { stdio: 'inherit' });
}*/

/* rebuild-serialport.js
 * Rebuilds SerialPort native bindings for the current Electron + arch.
 * Works on Windows/macOS/Linux. Avoids npx shims by using electron-rebuild programmatic API.
 */

const fs = require("fs");
const path = require("path");
const os = require("os");
const cp = require("child_process");

const cwd = process.cwd();
const isWin = process.platform === "win32";
const isLinux = process.platform === "linux";
const arch =
    process.argv.find((a) => a.startsWith("--arch="))?.split("=")[1] ||
    process.arch;
const force = process.argv.includes("--no-force") ? false : true;
const verbose = process.argv.includes("--verbose");

function log(...args) {
    console.log("[rebuild-serialport]", ...args);
}
function warn(...args) {
    console.warn("[rebuild-serialport]", ...args);
}
function run(cmd, opts = {}) {
    if (verbose) log(">", cmd);
    cp.execSync(cmd, { stdio: "inherit", ...opts });
}

function readJSON(p) {
    try {
        return JSON.parse(fs.readFileSync(p, "utf8"));
    } catch {
        return null;
    }
}

function getElectronVersion() {
    // 1) Try local electron package
    try {
        const p = require.resolve("electron/package.json", { paths: [cwd] });
        return require(p).version;
    } catch {}
    // 2) Try devDependencies
    const pkg = readJSON(path.join(cwd, "package.json"));
    const v = pkg?.dependencies?.electron || pkg?.devDependencies?.electron;
    if (v) return v.replace(/^[^0-9]*/, ""); // strip ^/~
    // 3) Env override
    if (process.env.ELECTRON_VERSION) return process.env.ELECTRON_VERSION;
    throw new Error(
        'Could not determine Electron version. Install "electron" or set ELECTRON_VERSION.'
    );
}

function ensureWindowsToolchain() {
    if (!isWin) return;
    // Prefer Python 3.11 because distutils is gone in 3.12 (node-gyp still uses it)
    if (!process.env.PYTHON) {
        try {
            const py311 = cp
                .execSync('py -3.11 -c "import sys; print(sys.executable)"', {
                    encoding: "utf8",
                })
                .trim();
            process.env.PYTHON = py311;
            log("Using Python:", py311);
        } catch {
            warn(
                'Python 3.11 not auto-detected. If build fails with "No module named distutils", install Python 3.11 and set PYTHON env var.'
            );
        }
    } else {
        log("Using PYTHON =", process.env.PYTHON);
    }
    if (!process.env.GYP_MSVS_VERSION) {
        process.env.GYP_MSVS_VERSION = "2022";
        log("Using GYP_MSVS_VERSION = 2022");
    }
}

function maybeLinuxArm64Tuning() {
    if (isLinux && (arch === "arm64" || os.arch() === "arm64")) {
        log(
            "Linux ARM64 detected — enabling build_from_source and electron headers."
        );
        process.env.npm_config_build_from_source = "true";
        process.env.npm_config_target_arch = "arm64";
        process.env.TARGET_ARCH = "arm64";
        process.env.runtime = "electron";
        // electron-rebuild will use headers automatically, but setting header URL doesn’t hurt
        process.env.disturl = "https://electronjs.org/headers";
    }
}

function cleanOldBuilds() {
    const targets = [
        path.join(cwd, "node_modules", "@serialport", "bindings-cpp", "build"),
        path.join(cwd, "node_modules", "serialport", "build"),
    ];
    for (const t of targets) {
        if (fs.existsSync(t)) {
            log("Removing old build dir:", t);
            fs.rmSync(t, { recursive: true, force: true });
        }
    }
}

async function rebuildProgrammatic(electronVersion) {
    let rebuild;
    try {
        // electron-rebuild v3 programmatic API
        ({ rebuild } = require("electron-rebuild"));
    } catch (e) {
        warn(
            "Programmatic API not available, falling back to CLI. Details:",
            e.message
        );
        return false;
    }

    // Try new-style object signature first, fall back to legacy positional if needed.
    try {
        log("Starting programmatic rebuild…", { electronVersion, arch, force });
        // Newer electron-rebuild versions accept an options object:
        await rebuild({
            buildPath: cwd,
            electronVersion,
            arch,
            headerURL: "https://electronjs.org/headers",
            force,
            onlyModules: ["serialport", "@serialport/bindings-cpp"],
            debug: false,
        });
        return true;
    } catch (e1) {
        warn(
            "Programmatic (object) signature failed, trying legacy signature…",
            e1.message
        );
        try {
            // Legacy: rebuild(buildPath, electronVersion, arch, extraModules, force, headerURL, types, mode, onlyModules, debug, useCache, prebuildTagPrefix)
            await rebuild(
                cwd,
                electronVersion,
                arch,
                undefined,
                force,
                "https://electronjs.org/headers",
                undefined,
                undefined,
                ["serialport", "@serialport/bindings-cpp"],
                false,
                true
            );
            return true;
        } catch (e2) {
            warn("Programmatic (legacy) signature failed:", e2.message);
            return false;
        }
    }
}

function rebuildCLI(electronVersion) {
    // Call the Windows .cmd or POSIX shim directly from node_modules to avoid npx weirdness.
    const binDir = path.join(cwd, "node_modules", ".bin");
    const exe = isWin
        ? path.join(binDir, "electron-rebuild.cmd")
        : path.join(binDir, "electron-rebuild");
    if (!fs.existsSync(exe)) {
        throw new Error(
            `electron-rebuild not found at ${exe}. Run: npm i -D electron-rebuild`
        );
    }
    const only = "serialport,@serialport/bindings-cpp";
    const cmd = `"${exe}" -f -w "${only}" --arch=${arch} --headerURL=https://electronjs.org/headers --version=${electronVersion}`;
    run(cmd, { cwd });
}

(async function main() {
    log("System:", {
        platform: process.platform,
        arch,
        node: process.versions.node,
    });
    const electronVersion = getElectronVersion();
    log("Electron version:", electronVersion);

    ensureWindowsToolchain();
    maybeLinuxArm64Tuning();
    cleanOldBuilds();

    const ok = await rebuildProgrammatic(electronVersion);
    if (!ok) {
        log("Falling back to CLI…");
        rebuildCLI(electronVersion);
    }

    // Confirm the binding exists (either prebuild or local build)
    const builtNode = path.join(
        cwd,
        "node_modules",
        "@serialport",
        "bindings-cpp",
        "build",
        "Release",
        "bindings.node"
    );
    const prebuildDir = path.join(
        cwd,
        "node_modules",
        "@serialport",
        "bindings-cpp",
        "prebuilds",
        `${process.platform}-${arch}`
    );
    if (fs.existsSync(builtNode)) {
        log("✅ Built native binary:", builtNode);
    } else if (fs.existsSync(prebuildDir)) {
        log("✅ Found prebuilds directory:", prebuildDir);
    } else {
        warn("⚠️  No native binary found. Check logs above for errors.");
        process.exitCode = 1;
    }
})().catch((err) => {
    console.error("\n❌ Rebuild failed:", err.stack || err.message);
    process.exit(1);
});
