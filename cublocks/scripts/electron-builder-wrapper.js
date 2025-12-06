/**
 * @overview Electron Builder Wrapper – 64-bit Windows Only
 * Builds only x64 NSIS installers. Removes ia32, appx, and ZIP errors.
 */

const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const masDevProfile =
    "build/Development_edu.mit.scratch.scratch-desktop.provisionprofile";

/**
 * Strip code signing config (CSC_*) from env
 */
const stripCSC = (environment) => {
    const {
        CSC_LINK,
        CSC_KEY_PASSWORD,
        WIN_CSC_LINK,
        WIN_CSC_KEY_PASSWORD,
        ...stripped
    } = environment;
    return stripped;
};

/**
 * Get platform flag
 */
const getPlatformFlag = () => {
    switch (process.platform) {
        case "win32":
            return "--windows";
        case "darwin":
            return "--macos";
        case "linux":
            return "--linux";
        default:
            throw new Error(`Unsupported platform: ${process.platform}`);
    }
};

/**
 * Run electron-builder using `npx` (safe on Windows)
 */
const runBuilder = (wrapperConfig, target) => {
    const shouldStripCSC =
        target.name.includes("appx") || !wrapperConfig.doSign;
    const env = shouldStripCSC ? stripCSC(process.env) : process.env;

    // Only require signing in dist mode for Windows NSIS builds
    if (
        wrapperConfig.doSign &&
        target.platform === "win32" &&
        target.name.includes("nsis") &&
        !(env.CSC_LINK || env.WIN_CSC_LINK)
    ) {
        throw new Error("Signing NSIS build requires CSC_LINK or WIN_CSC_LINK");
    }

    // Warn if building unsigned NSIS in dev mode
    if (
        !wrapperConfig.doSign &&
        target.platform === "win32" &&
        target.name.includes("nsis") &&
        !(env.CSC_LINK || env.WIN_CSC_LINK)
    ) {
        console.log("⚠️  Building unsigned NSIS installer (dev/mvp mode)");
    }

    // Build platform flag based on target platform (not process platform for cross-compilation)
    const platformFlag =
        target.platform === "win32"
            ? "--windows"
            : target.platform === "darwin"
            ? "--macos"
            : "--linux";

    let args = [platformFlag, target.name];

    // Windows: Force x64
    if (target.platform === "win32") {
        args.push("--x64");
    }

    // macOS config
    if (target.platform === "darwin") {
        args.push(
            `--c.mac.type=${
                wrapperConfig.mode === "dist" ? "distribution" : "development"
            }`
        );
        args.push("--universal");
        if (target.name === "mas-dev") {
            args.push(`--c.mac.provisioningProfile=${masDevProfile}`);
        }
        if (wrapperConfig.doSign) {
            args.push("--c.afterSign=scripts/afterSign.js");
        } else {
            args.push("--c.mac.identity=null");
        }
    }

    if (!wrapperConfig.doPackage) {
        args.push("--dir", "--c.compression=store");
    }

    // Preserve publish config for auto-updater (unless explicitly disabled)
    if (!wrapperConfig.doPublish) {
        args.push("--c.publish=never");
    }

    args = args.concat(wrapperConfig.builderArgs);

    console.log(`running electron-builder with arguments: ${args.join(" ")}`);

    // Use `npx` to safely run local electron-builder
    const npxCmd = process.platform === "win32" ? "npx.cmd" : "npx";
    const result = spawnSync(npxCmd, ["electron-builder", ...args], {
        env,
        stdio: "inherit",
        shell: true,
    });

    if (result.error) throw result.error;
    if (result.signal)
        throw new Error(`Terminated by signal: ${result.signal}`);
    if (result.status) throw new Error(`Exit code: ${result.status}`);
};

/**
 * Define targets – Windows: only nsis:x64 unless cross-compiling
 */
const calculateTargets = (wrapperConfig) => {
    const targets = [];

    // Check if --linux, --windows, or --macos flag was passed for cross-compilation
    const hasLinuxFlag = wrapperConfig.builderArgs.includes("--linux");
    const hasWindowsFlag = wrapperConfig.builderArgs.includes("--windows");
    const hasMacFlag = wrapperConfig.builderArgs.includes("--macos");

    // If platform flag specified, use that instead of process.platform
    // Fedora 43+ cannot build RPM due to rpm >=6.0 incompat with xzmt
    if (hasLinuxFlag) {
        targets.push({ name: "appimage", platform: "linux" });
        targets.push({ name: "deb", platform: "linux" });
        // No RPM target
        return targets;
    }


    if (hasWindowsFlag && process.platform !== "win32") {
        targets.push({ name: "nsis", platform: "win32" });
        return targets;
    }

    if (hasMacFlag && process.platform !== "darwin") {
        targets.push({ name: "dmg", platform: "darwin" });
        return targets;
    }

    // Default: native platform
    switch (process.platform) {
        case "win32":
            targets.push({ name: "nsis", platform: "win32" }); // x64 forced in runBuilder
            break;

        case "darwin":
            if (fs.existsSync(masDevProfile)) {
                targets.push({ name: "mas-dev", platform: "darwin" });
            } else {
                console.log(`Skipping mas-dev: ${masDevProfile} missing`);
            }
            if (wrapperConfig.doSign) {
                targets.push({ name: "mas", platform: "darwin" });
            } else {
                console.log("Skipping mas: code-signing disabled");
            }
            targets.push({ name: "dmg", platform: "darwin" });
            break;

        case "linux":
            targets.push({ name: "appimage", platform: "linux" });
            targets.push({ name: "deb", platform: "linux" });
            // RPM removed - incompatible with Fedora 43's RPM 6.0 (xzmt compression issue)
            break;

        default:
            throw new Error(`Unknown platform: ${process.platform}`);
    }

    return targets;
};

/**
 * Parse CLI args: --mode=dev|dist|dir
 */
const parseArgs = () => {
    const scriptArgs = process.argv.slice(2);
    const builderArgs = [];
    let mode = "dev";

    for (const arg of scriptArgs) {
        if (arg.startsWith("--mode=")) {
            mode = arg.split("=")[1];
        } else if (arg.startsWith("--mode")) {
            const match = arg.match(/--mode\s+(\S+)/);
            if (match) mode = match[1];
        } else {
            builderArgs.push(arg);
        }
    }

    let doPackage = true;
    let doSign = false;
    let doPublish = false; // New flag for publish config

    switch (mode) {
        case "dev":
            doPackage = true;
            doSign = false;
            doPublish = true; // ← Enable publish in dev mode (for auto-updater)
            break;
        case "dir":
            doPackage = false;
            doSign = false;
            doPublish = false;
            break;
        case "dist":
            doPackage = true;
            doSign = true;
            doPublish = true; // ← Always publish in dist mode
            break;
        default:
            throw new Error(`Invalid mode: ${mode}`);
    }

    return { builderArgs, doPackage, doSign, doPublish, mode };

};

/**
 * Main
 */
const main = () => {
    const wrapperConfig = parseArgs();
    wrapperConfig.targets = calculateTargets(wrapperConfig);

    for (const target of wrapperConfig.targets) {
        runBuilder(wrapperConfig, target);
    }
};

main();
