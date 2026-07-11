const fs = require("fs-extra");
const path = require("path");

async function copyAllAssets() {
    const guiBuild = path.join(
        __dirname,
        "../node_modules/@cublocks/cublocks-gui/dist/static/monaco",
    );
    const desktopStatic = path.join(__dirname, "../static/monaco");

    try {
        await fs.ensureDir(desktopStatic);
        await fs.copy(guiBuild, desktopStatic, { overwrite: true });
        console.log("✅ All cublocks-gui build assets copied successfully");
    } catch (err) {
        console.error("❌ Asset copy failed:", err);
    }
}

copyAllAssets();
// on cublocks-desktop bash run,  node scripts/copy-assets.js
