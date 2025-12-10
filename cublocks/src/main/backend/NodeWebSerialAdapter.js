const { SerialPort } = require("serialport");
const config = require("../../../config/default");
const { getLogger } = require("../common/logger");

const serialLog = getLogger('main:serial-adapter');

class NodeWebSerialAdapter {
    constructor(portPath, baudRate = config.serial.baudRate) {
        this.portPath = portPath;
        this.baudRate = baudRate;
        this.buffer = [];
        this.port = new SerialPort({
            path: portPath,
            baudRate,
            autoOpen: true,
        });

        this.deviceInfo = { usbVendorId: 0x0000, usbProductId: 0x0000 };
        this._setupReader();
        this._setDeviceInfo();

        // ✅ WebSerial-like structure
        this.readable = {
            getReader: () => ({
                read: () => this._readChunk(),
                releaseLock: () => {},
            }),
        };

        this.writable = {
            getWriter: () => ({
                write: (data) => this._writeChunk(data),
                releaseLock: () => {},
            }),
        };

        // ✅ Ensure readable and writable also have getInfo()
        this.readable.getInfo = () => this.deviceInfo;
        this.writable.getInfo = () => this.deviceInfo;
    }

    async _setDeviceInfo() {
        try {
            const ports = await SerialPort.list();
            const info = ports.find((p) => p.path === this.portPath);
            if (info) {
                this.deviceInfo.usbVendorId = info.vendorId
                    ? parseInt(info.vendorId, 16)
                    : 0x0000;
                this.deviceInfo.usbProductId = info.productId
                    ? parseInt(info.productId, 16)
                    : 0x0000;
            }
        } catch (e) {
            serialLog.warn("Could not fetch device info:", e);
        }
    }

    _setupReader() {
        this.port.on("data", (data) => {
            this.buffer.push(...data);
        });
    }

    async _readChunk() {
        while (this.buffer.length === 0) {
            await new Promise((resolve) => setTimeout(resolve, 1));
        }
        const chunk = this.buffer.splice(0, this.buffer.length);
        return { value: new Uint8Array(chunk), done: false };
    }

    async _writeChunk(data) {
        return new Promise((resolve, reject) => {
            this.port.write(Buffer.from(data), (err) => {
                if (err) reject(err);
                else resolve();
            });
        });
    }

    async close() {
        return new Promise((resolve, reject) => {
            this.port.close((err) => {
                if (err) reject(err);
                else resolve();
            });
        });
    }

    getInfo() {
        return this.deviceInfo;
    }
}

module.exports = NodeWebSerialAdapter;
