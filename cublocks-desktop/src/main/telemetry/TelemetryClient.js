import ElectronStore from "electron-store";
import nets from "nets";
import * as os from "os";
import { app } from "electron"; // Main process only
import { v1 as uuidv1, v4 as uuidv4 } from "uuid";
import dns from "dns";

const TelemetryServerURL = Object.freeze({
    staging: "https://cublockstelemetry.thecubeafrica.com/",
    production: "https://cublockstelemetry.thecubeafrica.com/",
});

const DefaultServerURL =
    process.env.NODE_ENV === "production"
        ? TelemetryServerURL.production
        : TelemetryServerURL.staging;

const DefaultStoreName = "telemetry";
const DefaultDeliveryInterval = 15; // Frequent attempts when online
const DefaultNetworkCheckInterval = 20; // Quick detection
const DefaultQueueLimit = 5000; // Very large for long offline periods
const DefaultMaxPacketAgeDays = 180; // Keep events for up to 6 months
const DeliveryAttemptLimit = 7; // Generous retries

const platform = [
    `${os.platform()} ${os.release()}`,
    `Electron ${process.versions.electron}`,
    `Store=${process.mas || process.windowsStore || false}`,
].join(", ");

class TelemetryClient {
    constructor({
        storeName = DefaultStoreName,
        clientID,
        serverURL,
        didOptIn,
        deliveryInterval = DefaultDeliveryInterval,
        networkCheckInterval = DefaultNetworkCheckInterval,
        queueLimit = DefaultQueueLimit,
        maxPacketAgeDays = DefaultMaxPacketAgeDays,
        deliveryAttemptLimit = DeliveryAttemptLimit,
    } = {}) {
        this._store = new ElectronStore({ name: storeName });

        // Client ID
        if (clientID) {
            this.clientID = clientID;
        } else if (!this._store.has("clientID")) {
            this.clientID = uuidv1();
            this._store.set("clientID", this.clientID);
        }

        if (typeof didOptIn !== "undefined") {
            this.didOptIn = didOptIn;
        }

        this._serverURL = serverURL || DefaultServerURL;
        this._maxPacketAgeMs = maxPacketAgeDays * 24 * 60 * 60 * 1000;

        this._packetQueue = this._store.get("packetQueue", []);
        this._cleanupOldPackets(); // Remove anything older than 6 months

        this._networkIsOnline = false;
        this._busy = false;
        this._flushingOnQuit = false;

        this._deliveryInterval = Math.max(deliveryInterval, 5);
        this._networkCheckInterval = Math.max(networkCheckInterval, 10);
        this._queueLimit = Math.max(queueLimit, 100);
        this._deliveryAttemptLimit = Math.max(deliveryAttemptLimit, 3);

        // Bind methods
        this._attemptDelivery = this._attemptDelivery.bind(this);
        this._updateNetworkStatus = this._updateNetworkStatus.bind(this);
        this._flushOnQuit = this._flushOnQuit.bind(this);

        // Start monitoring
        this._networkTimer = setInterval(
            this._updateNetworkStatus,
            this._networkCheckInterval * 1000
        );
        setTimeout(this._updateNetworkStatus, 0);

        this._deliveryTimer = setInterval(
            this._attemptDelivery,
            this._deliveryInterval * 1000
        );
        setTimeout(this._attemptDelivery, 3000);

        // Best-effort send before quit
        if (app) {
            app.on("before-quit", this._flushOnQuit);
            app.on("window-all-closed", this._flushOnQuit);
        }
    }

    dispose() {
        if (this._networkTimer) clearInterval(this._networkTimer);
        if (this._deliveryTimer) clearInterval(this._deliveryTimer);
        if (app) {
            app.removeListener("before-quit", this._flushOnQuit);
            app.removeListener("window-all-closed", this._flushOnQuit);
        }
        this._networkTimer = null;
        this._deliveryTimer = null;
    }

    get didOptIn() {
        return this._store.get("optIn");
    }

    set didOptIn(value) {
        const optedIn = !!value;
        this._store.set("optIn", optedIn);

        if (optedIn === false) {
            console.info("Telemetry: User said no to sharing usage data");
        }

        // Said yes: send what has been waiting
        if (optedIn === true && this._deliveryTimer) {
            console.info("Telemetry: User agreed to share usage data");
            setTimeout(() => this._attemptDelivery(), 1000);
        }

        if (optedIn === false && this._packetQueue.length > 0) {
            console.info(
                "Telemetry: User opted out — clearing all queued events"
            );
            this._packetQueue = [];
            this.saveQueue();
        }
    }

    get clientID() {
        return this._store.get("clientID");
    }

    set clientID(value) {
        this._store.set("clientID", value);
    }

    saveQueue() {
        this._store.set("packetQueue", this._packetQueue);
    }

    _cleanupOldPackets() {
        const now = Date.now();
        const initialCount = this._packetQueue.length;

        this._packetQueue = this._packetQueue.filter((info) => {
            const age = now - info.packet.timestamp;
            return age <= this._maxPacketAgeMs;
        });

        if (this._packetQueue.length < initialCount) {
            console.info(
                `Telemetry: Cleaned up ${
                    initialCount - this._packetQueue.length
                } expired events`
            );
            this.saveQueue();
        }
    }

    addEvent(eventName, additionalFields = {}) {
        if (!this.clientID) return;
        // The user said no to sharing usage data: record nothing
        if (this.didOptIn === false) return;

        const packet = {
            clientID: this.clientID,
            id: uuidv4(),
            name: eventName,
            platform,
            timestamp: Date.now(),
            userTimezone: new Date().getTimezoneOffset(),
            ...additionalFields,
        };

        this._packetQueue.push({
            attempts: 0,
            packet,
        });

        // Keep only newest if limit reached
        if (this._packetQueue.length > this._queueLimit) {
            const dropped = this._packetQueue.splice(
                0,
                this._packetQueue.length - this._queueLimit
            );
            console.info(
                `Telemetry: Queue limit reached — dropped ${dropped.length} oldest events`
            );
        }

        this.saveQueue();
    }

    /**
     * Send one event straight away, without the queue. Resolves true when the
     * server accepted it, false on any failure or after timeoutMs.
     * Used for the "still here" signal and for "app closed" while quitting.
     */
    sendNow(eventName, additionalFields = {}, timeoutMs = 5000) {
        return new Promise((resolve) => {
            if (!this.clientID || this.didOptIn !== true || !this._networkIsOnline) {
                resolve(false);
                return;
            }
            const packet = {
                clientID: this.clientID,
                id: uuidv4(),
                name: eventName,
                platform,
                timestamp: Date.now(),
                userTimezone: new Date().getTimezoneOffset(),
                ...additionalFields,
            };
            let done = false;
            const started = Date.now();
            const quiet = eventName === "app::heartbeat";
            const finish = (ok, why) => {
                if (done) return;
                done = true;
                clearTimeout(timer);
                if (!quiet) {
                    const secs = ((Date.now() - started) / 1000).toFixed(1);
                    console.info(
                        ok
                            ? `Telemetry: Sent event "${eventName}" directly (${secs} s)`
                            : `Telemetry: Could not send event "${eventName}" directly: ${why} (${secs} s); it will be sent next time`
                    );
                }
                resolve(ok);
            };
            const timer = setTimeout(() => finish(false, "no answer in time"), timeoutMs);
            try {
                nets(
                    {
                        body: JSON.stringify(packet) + "\n",
                        headers: { "Content-Type": "application/json" },
                        method: "POST",
                        url: this._serverURL,
                        timeout: timeoutMs,
                    },
                    (err, res) => {
                        const ok = !err && res && res.statusCode >= 200 && res.statusCode < 300;
                        finish(ok, err ? err.message : `server answered ${res && res.statusCode}`);
                    }
                );
            } catch (e) {
                finish(false, e.message);
            }
        });
    }

    _flushOnQuit() {
        if (this._flushingOnQuit || this._packetQueue.length === 0) return;
        this._flushingOnQuit = true;

        if (this._networkIsOnline && this.didOptIn === true) {
            this._sendNextEvent(); // Fire-and-forget one last attempt
        }
    }

    _attemptDelivery() {
        if (this._busy || this._flushingOnQuit) return;
        if (!this._networkIsOnline || this._packetQueue.length === 0) return;
        if (this.didOptIn === false) {
            this._packetQueue = [];
            this.saveQueue();
            return;
        }
        // Send only after the user has said yes to sharing usage data. Until
        // they answer, events wait in the queue (and are sent if they say yes).
        if (this.didOptIn !== true) {
            // Say so once per session, so it is clear why nothing is sent
            if (!this._loggedWaitingForConsent) {
                this._loggedWaitingForConsent = true;
                console.info(
                    `Telemetry: ${this._packetQueue.length} event(s) waiting — the user has not yet agreed to share usage data`
                );
            }
            return;
        }

        this._sendNextEvent();
    }

    // Sends ONE event at a time
    _sendNextEvent() {
        if (this._busy) return;
        this._busy = true;

        const info = this._packetQueue.shift();
        if (!info) {
            this._busy = false;
            return;
        }

        info.attempts++;

        nets(
            {
                body: JSON.stringify(info.packet) + "\n", // Append newline as requested
                headers: { "Content-Type": "application/json" },
                method: "POST",
                url: this._serverURL,
                timeout: 15000,
            },
            (err, res) => {
                const success =
                    !err &&
                    res &&
                    res.statusCode >= 200 &&
                    res.statusCode < 300;

                if (success) {
                    console.info(
                        `Telemetry: Sent event "${info.packet.name}" (attempt ${info.attempts})`
                    );
                    // Do NOT requeue — it's gone
                } else {
                    console.warn(
                        `Telemetry: Failed to send event "${info.packet.name}" (attempt ${info.attempts})`,
                        {
                            error: err?.message,
                            status: res?.statusCode,
                        }
                    );

                    const refused = res && res.statusCode >= 400 && res.statusCode < 500;
                    if (refused) {
                        console.warn(
                            `Telemetry: Server refused event "${info.packet.name}" — not retrying`
                        );
                    } else if (info.attempts < this._deliveryAttemptLimit) {
                        this._packetQueue.push(info); // Requeue for later
                    } else {
                        console.warn(
                            `Telemetry: Dropping event "${info.packet.name}" after ${this._deliveryAttemptLimit} attempts`
                        );
                    }
                }

                this.saveQueue();
                this._busy = false;

                // Continue sending next event soon if queue not empty and online
                if (
                    this._packetQueue.length > 0 &&
                    this._networkIsOnline &&
                    this.didOptIn === true
                ) {
                    const delay = Math.min(
                        1000 * Math.pow(2, info.attempts - 1),
                        30000
                    ); // Exponential backoff
                    setTimeout(
                        () => this._attemptDelivery(),
                        delay + Math.random() * 1000
                    );
                }
            }
        );
    }

    _updateNetworkStatus() {
        // dns.lookup() on an IP literal never touches the network, so it always
        // reported "online". Resolve the telemetry host itself instead.
        let host;
        try {
            host = new URL(this._serverURL).hostname;
        } catch (e) {
            host = "cublockstelemetry.thecubeafrica.com";
        }
        dns.resolve(host, (err) => {
            const nowOnline = !err;
            const wasOnline = this._networkIsOnline;
            this._networkIsOnline = nowOnline;

            // Only when going from offline to online (not on every check)
            if (nowOnline && !wasOnline) {
                console.info(
                    "Telemetry: Internet restored — resuming event delivery"
                );
                setTimeout(() => this._attemptDelivery(), 1000);
            }
        });
    }
}

export default TelemetryClient;
