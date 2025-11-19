/**
 * Updated & Fixed electron-builder-wrapper.js for Scratch Desktop forks (e.g. CublocksV2)
 * Changes:
 *   - Windows: ONLY builds NSIS installer → NO MORE APPX → NO MORE ZIP ERRORS
 *   - Keeps full macOS & Linux support
 *   - Clean comments for future maintenance
 */

const { spawnSync } = require("child_process");
const fs = require("fs");

const masDevProfile =
    "build/Development_edu.mit.scratch.scratch-desktop.provisionprofile";

/**
 * Strip code signing variables (used for AppX builds)
 */
const stripCSC = function (environment) {
    const {
        CSC_LINK: _CSC_LINK,
        CSC_KEY_PASSWORD: _CSC_KEY_PASSWORD,
        WIN_CSC_LINK: _WIN_CSC_LINK,
        WIN_CSC_KEY_PASSWORD: _WIN_CSC_KEY_PASSWORD,
        ...strippedEnvironment
    } = environment;
    return strippedEnvironment;
};

/**
 * Get platform flag for electron-builder
 */
const getPlatformFlag = function () {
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
 * Run electron-builder for a specific target
 */
const runBuilder = function (wrapperConfig, target) {
    const shouldStripCSC =
        !wrapperConfig.doSign || target.name.includes("appx");
    const childEnvironment = shouldStripCSC
        ? stripCSC(process.env)
        : process.env;

    const platformFlag = getPlatformFlag();
    let allArgs = [platformFlag, target.name];

    // macOS-specific flags
    if (target.platform === "darwin") {
        allArgs.push(
            `--c.mac.type=${
                wrapperConfig.mode === "dist" ? "distribution" : "development"
            }`
        );
        allArgs.push("--universal");
        if (target.name === "mas-dev") {
            allArgs.push(`--c.mac.provisioningProfile=${masDevProfile}`);
        }
        if (wrapperConfig.doSign) {
            chained;
            allArgs.push("--c.afterSign=scripts/afterSign.js");
        } else {
            allArgs.push("--c.mac.identity=null");
        }
    }

    if (!wrapperConfig.doPackage) {
        allArgs.push("--dir", "--c.compression=store");
    }

    allArgs = allArgs.concat(wrapperConfig.builderArgs);

    console.log(`\nRunning electron-builder → ${target.name}`);
    console.log(`Arguments: ${allArgs.join(" ")}\n`);

    const result = spawnSync("electron-builder", allArgs, {
        env: childEnvironment,
        shell: true,
        stdio: "inherit",
    });

    if (result.error || result.signal || result.status) {
        throw new Error(`Build failed for target: ${target.name}`);
    }
};

/**
 * Define which targets to build per platform
 */
const calculateTargets = function (wrapperConfig) {
    const targets = [];

    switch (process.platform) {
        case "win32":
            // ONLY NSIS → normal .exe installer (perfect for custom builds like CublocksV2)
            targets.push({ name: "nsis", platform: "win32" });
            // Optional: use 'nsis:x64' for 64-bit only (faster)
            // targets.push({ name: 'nsis:x64', platform: 'win32' });
            break;

        case "darwin":
            if (fs.existsSync(masDevProfile)) {
                targets.push({ name: "mas-dev", platform: "darwin" });
            } else {
                console.log(`Skipping mas-dev: ${masDevProfile} not found`);
            }
            if (wrapperConfig.doSign) {
                targets.push({ name: "mas", platform: "darwin" });
            }
            targets.push({ name: "dmg", platform: "darwin" });
            break;

        case "linux":
            targets.push({ name: "appimage", platform: "linux" });
            break;
    }

    return targets;
};

/**
 * Parse CLI args (supports --mode=dist, --mode=dir, etc.)
 */
const parseArgs = function () {
    const scriptArgs = process.argv.slice(2);
    const builderArgs = [];
    let mode = "dev";

    for (const arg of scriptArgs) {
        if (arg.startsWith("--mode=")) {
            mode = arg.split("=")[1];
        } else if (arg.startsWith("--mode")) {
            mode = scriptArgs[scriptArgs.indexOf(arg) + 1];
        } else {
            builderArgs.push(arg);
        }
    }

    const doPackage = mode !== "dir";
    const doSign = mode === "dist";

    return { builderArgs, doPackage, doSign, mode };
};

/**
 * Main
 */
const main = function () {
    const wrapperConfig = parseArgs();
    wrapperConfig.targets = calculateTargets(wrapperConfig);

    if (wrapperConfig.targets.length === 0) {
        console.log("No targets to build for this platform.");
        return;
    }

    for (const target of wrapperConfig.targets) {
        runBuilder(wrapperConfig, target);
    }

    console.log("\nAll builds completed successfully!\n");
};

main();
