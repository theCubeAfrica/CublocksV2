/**
 * @overview This script runs `electron-builder` with special management of code signing
 * configuration on Windows.
 *
 * ⚠️ NOTE ABOUT APPX (Microsoft Store):
 * - APPX requires special signing using a Windows Store certificate
 * - APPX ignores CSC_LINK / WIN_CSC_LINK
 * - This script strips CSC for APPX builds on purpose
 */

/**
 * Now builds ONLY 64-bit targets (x64 on Windows/Linux, universal macOS).
 * Running this script with no parameters builds all 64-bit targets for the platform.
 */

const { spawnSync } = require("child_process");
const fs = require("fs");

const masDevProfile =
    "build/Development_edu.mit.scratch.scratch-desktop.provisionprofile";

/**
 * Strip any code signing configuration (CSC) from environment variables.
 *
 * ⚠️ APPX WHY?
 * AppX has *its own* signing process done by electron-builder with the
 * Windows Store identity certificate (publisher + identityName).
 * APPX **must not** use CSC_LINK certificates.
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
 * @returns {string} - electron-builder flag based on OS.
 */
const getPlatformFlag = function () {
    switch (process.platform) {
        case "win32":
            return "--windows";
        case "darwin":
            return "--macos";
        case "linux":
            return "--linux";
    }
    throw new Error(
        `Could not determine platform flag for platform: ${process.platform}`
    );
};

/**
 * Run electron-builder for one target.
 */
const runBuilder = function (wrapperConfig, target) {
    /**
     * For APPX:
     * - electron-builder automatically signs APPX using appx identity
     * - CSC is ignored and must be stripped
     */
    const shouldStripCSC =
        target.name.includes("appx") || !wrapperConfig.doSign;

    const childEnvironment = shouldStripCSC
        ? stripCSC(process.env)
        : process.env;

    /**
     * NSIS requires CSC_LINK when signing.
     * APPX does NOT use CSC_LINK.
     */
    if (
        wrapperConfig.doSign &&
        target.name.includes("nsis") &&
        !(childEnvironment.CSC_LINK || childEnvironment.WIN_CSC_LINK)
    ) {
        throw new Error(`Signing NSIS build requires CSC_LINK or WIN_CSC_LINK`);
    }

    const platformFlag = getPlatformFlag();
    let allArgs = [platformFlag, target.name];

    if (target.platform === "darwin") {
        allArgs.push(
            `--c.mac.type=${
                wrapperConfig.mode === "dist" ? "distribution" : "development"
            }`
        );

        // macOS universal binary (arm64 + x64)
        allArgs.push("--universal");

        if (target.name === "mas-dev") {
            // MAS dev profile required for Mac App Store debugging builds
            allArgs.push(`--c.mac.provisioningProfile=${masDevProfile}`);
        }

        if (wrapperConfig.doSign) {
            allArgs.push("--c.afterSign=scripts/afterSign.js");
        } else {
            // Disable mac signing entirely
            allArgs.push("--c.mac.identity=null");
        }
    }

    // Force x64 builds on Windows/Linux
    if (target.platform === "win32" || target.platform === "linux") {
        allArgs.push("--x64");
    }

    if (!wrapperConfig.doPackage) {
        allArgs.push("--dir", "--c.compression=store");
    }

    allArgs = allArgs.concat(wrapperConfig.builderArgs);
    console.log(
        `running electron-builder with arguments: ${allArgs.join(" ")}`
    );

    const result = spawnSync("electron-builder", allArgs, {
        env: childEnvironment,
        shell: true,
        stdio: "inherit",
    });

    if (result.error) throw result.error;
    if (result.signal)
        throw new Error(
            `Child process terminated due to signal ${result.signal}`
        );
    if (result.status)
        throw new Error(`Child process returned status code ${result.status}`);
};

/**
 * Define 64-bit-only build targets per platform.
 *
 * ⚠️ APPX:
 * - Uncomment microsoftStore target if you want APPX builds.
 */
const calculateTargets = function (wrapperConfig) {
    const availableTargets = {
        macAppStore: {
            name: "mas",
            platform: "darwin",
        },
        macAppStoreDev: {
            name: "mas-dev",
            platform: "darwin",
        },
        macDirectDownload: {
            name: "dmg",
            platform: "darwin",
        },

        /**
         * ⚠️ APPX target:
         * - Uses `appx` target name
         * - Requires identityName + publisher in electron-builder.yml
         * - Requires NO CSC certificates
         * - Must be signed by Windows Store certificate
         */
        /*microsoftStore: {
            name: "appx",   // APPX ONLY
            platform: "win32",
        },*/

        windowsDirectDownload: {
            name: "nsis",
            platform: "win32",
        },

        linuxAppImage: {
            name: "appimage",
            platform: "linux",
        },
    };

    const targets = [];

    switch (process.platform) {
        case "win32":
            // APPX: Microsoft Store package
            // targets.push(availableTargets.microsoftStore); // <-- This builds APPX

            // Standard (non-store) Windows installer (NSIS)
            targets.push(availableTargets.windowsDirectDownload);
            break;

        case "darwin":
            if (fs.existsSync(masDevProfile)) {
                targets.push(availableTargets.macAppStoreDev);
            } else {
                console.log(
                    `skipping target "${availableTargets.macAppStoreDev.name}": ${masDevProfile} missing`
                );
            }
            if (wrapperConfig.doSign) {
                targets.push(availableTargets.macAppStore);
            } else {
                console.log(
                    `skipping target "${availableTargets.macAppStore.name}" because code-signing is disabled`
                );
            }
            targets.push(availableTargets.macDirectDownload);
            break;

        // case "linux":
        //     targets.push(availableTargets.linuxAppImage);

        //     break;
        case "linux":
            targets.push(availableTargets.linuxAppImage);
            targets.push({
                name: "deb",
                 platform: "linux",
                     });
        break;

        default:
            throw new Error(`Unsupported platform: ${process.platform}`);
    }

    return targets;
};

const parseArgs = function () {
    const scriptArgs = process.argv.slice(2);
    const builderArgs = [];
    let mode = "dev";

    for (const arg of scriptArgs) {
        if (arg.startsWith("--mode")) {
            const parts = arg.split(/--mode[= ]?/);
            if (parts.length > 1) mode = parts[1];
        } else {
            builderArgs.push(arg);
        }
    }

    let doPackage, doSign;
    switch (mode) {
        case "dev":
            doPackage = true;
            doSign = false;
            break;
        case "dir":
            doPackage = false;
            doSign = false;
            break;
        case "dist":
            doPackage = true;
            doSign = true;
            break;
        default:
            doPackage = true;
            doSign = true;
    }

    return { builderArgs, doPackage, doSign, mode };
};

const main = function () {
    const wrapperConfig = parseArgs();
    wrapperConfig.targets = calculateTargets(wrapperConfig);

    for (const target of wrapperConfig.targets) {
        runBuilder(wrapperConfig, target);
    }
};

main();
