/**
 * Privacy-First Analytics for Cublocks
 * Tracks anonymous usage metrics for investor reporting
 * GDPR/COPPA/FERPA compliant - NO PII collected
 */

const posthog = require('posthog-node');
const { machineIdSync } = require('node-machine-id');
const { getLogger } = require('./logger');

const telemetryLog = getLogger('main:telemetry');

let posthogClient = null;
let isEnabled = false;
let anonymousDeviceId = null;

/**
 * Initialize telemetry (call once on app start)
 */
function initTelemetry() {
    // Only enable in production
    if (process.env.NODE_ENV !== 'production') {
        telemetryLog.info('Telemetry disabled (not production)');
        return;
    }

    // Check if user opted out
    if (process.env.ENABLE_TELEMETRY === 'false') {
        telemetryLog.info('Telemetry disabled (user opt-out)');
        return;
    }

    // Require PostHog configuration
    if (!process.env.POSTHOG_API_KEY) {
        telemetryLog.warn('PostHog API key not configured');
        return;
    }

    try {
        // Initialize PostHog
        posthogClient = new posthog.PostHog(
            process.env.POSTHOG_API_KEY,
            {
                host: process.env.POSTHOG_HOST || 'https://app.posthog.com',
                flushAt: 20, // Send events in batches of 20
                flushInterval: 10000, // Send every 10 seconds
            }
        );

        // Generate anonymous device ID (persistent across sessions)
        anonymousDeviceId = generateAnonymousId();
        
        isEnabled = true;
        telemetryLog.info('Telemetry initialized successfully');

        // Track app launch
        trackEvent('app_launched', {
            platform: process.platform,
            arch: process.arch,
            app_version: process.env.npm_package_version || 'unknown',
        });

    } catch (error) {
        telemetryLog.error('Failed to initialize telemetry:', error);
        isEnabled = false;
    }
}

/**
 * Generate anonymous device ID (no PII)
 * Uses machine ID (hashed) for consistent device tracking
 */
function generateAnonymousId() {
    try {
        const machineId = machineIdSync();
        // Hash to make it anonymous
        const crypto = require('crypto');
        return crypto.createHash('sha256').update(machineId).digest('hex').substring(0, 16);
    } catch (error) {
        telemetryLog.warn('Could not generate machine ID, using random UUID');
        const { v4: uuidv4 } = require('uuid');
        return uuidv4();
    }
}

/**
 * Track an event (only if telemetry enabled)
 * @param {string} eventName - Event name (e.g., "code_executed", "block_added")
 * @param {object} properties - Event properties (NO PII!)
 */
function trackEvent(eventName, properties = {}) {
    if (!isEnabled || !posthogClient) return;

    try {
        // Add standard properties
        const enrichedProperties = {
            ...properties,
            platform: process.platform,
            app_version: process.env.npm_package_version || 'unknown',
            timestamp: new Date().toISOString(),
            // DO NOT include: username, email, IP, file paths with usernames
        };

        posthogClient.capture({
            distinctId: anonymousDeviceId,
            event: eventName,
            properties: enrichedProperties,
        });

        telemetryLog.debug(`Event tracked: ${eventName}`);
    } catch (error) {
        telemetryLog.error('Failed to track event:', error);
    }
}

/**
 * Track app close (flush remaining events)
 */
async function shutdownTelemetry() {
    if (!isEnabled || !posthogClient) return;

    try {
        trackEvent('app_closed');
        
        // Flush all pending events
        await posthogClient.shutdown();
        telemetryLog.info('Telemetry shutdown complete');
    } catch (error) {
        telemetryLog.error('Error during telemetry shutdown:', error);
    }
}

/**
 * Identify device with properties (NO PII!)
 * Call this once per session to set device properties
 */
function identifyDevice(properties = {}) {
    if (!isEnabled || !posthogClient) return;

    try {
        posthogClient.identify({
            distinctId: anonymousDeviceId,
            properties: {
                platform: process.platform,
                arch: process.arch,
                country: properties.country || 'unknown', // From IP geolocation (PostHog does this)
                // DO NOT include: name, email, school name
            },
        });
        
        telemetryLog.debug('Device identified');
    } catch (error) {
        telemetryLog.error('Failed to identify device:', error);
    }
}

module.exports = {
    initTelemetry,
    trackEvent,
    shutdownTelemetry,
    identifyDevice,
    isEnabled: () => isEnabled,
};
