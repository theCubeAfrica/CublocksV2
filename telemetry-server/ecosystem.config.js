// pm2 settings for the Cublocks telemetry server on a VPS.
//
//   pm2 start ecosystem.config.js     (first time)
//   pm2 restart cublocks-telemetry --update-env   (after changing .env)
//
// The dashboard password is read from the file ".env" next to this file.
// .env is never committed (the repository is public). Copy env.example to .env
// and fill it in.

const fs = require("fs");
const path = require("path");

// Read KEY=value lines from .env (no extra package needed)
function readEnvFile(file) {
    const env = {};
    if (!fs.existsSync(file)) return env;
    for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
        const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
        if (!m || line.trim().startsWith("#")) continue;
        env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, "$2");
    }
    return env;
}

const fileEnv = readEnvFile(path.join(__dirname, ".env"));

module.exports = {
    apps: [
        {
            name: "cublocks-telemetry",
            script: "server.js",
            cwd: __dirname,
            instances: 1, // one process: it appends to a single data file
            autorestart: true,
            max_memory_restart: "300M",
            env: {
                NODE_ENV: "production",
                HOST: "127.0.0.1", // only nginx on the same machine can reach it
                PORT: "3000",
                ...fileEnv,
            },
        },
    ],
};
