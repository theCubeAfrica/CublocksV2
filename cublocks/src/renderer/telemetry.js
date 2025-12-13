/**
 * Renderer Process Telemetry (React/Browser)
 * Uses posthog-js for browser-side analytics
 * 
 * NOTE: This is separate from main process telemetry (posthog-node)
 * Both track to the same PostHog project but use different SDKs
 */

import posthog from 'posthog-js';
import { getLogger } from '../common/logger';

const telemetryLog = getLogger('renderer:telemetry');

let isInitialized = false;

/**
 * Initialize PostHog in renderer process
 * Call this early in app startup (index.js or app.jsx)
 */
export function initRendererTelemetry() {
    // Only enable in production
    if (process.env.NODE_ENV !== 'production') {
        telemetryLog.info('Renderer telemetry disabled (not production)');
        return;
    }

    // Check if user opted out
    if (process.env.ENABLE_TELEMETRY === 'false') {
        telemetryLog.info('Renderer telemetry disabled (user opt-out)');
        return;
    }

    // Require PostHog configuration
    if (!process.env.POSTHOG_API_KEY || !process.env.POSTHOG_HOST) {
        telemetryLog.warn('PostHog not configured for renderer');
        return;
    }

    try {
        posthog.init(process.env.POSTHOG_API_KEY, {
            api_host: process.env.POSTHOG_HOST,
            
            // Privacy settings
            opt_out_capturing_by_default: false,
            disable_session_recording: true, // No screen recordings for privacy
            disable_persistence: false, // Keep session across app restarts
            
            // Performance settings
            loaded: (ph) => {
                telemetryLog.info('PostHog renderer initialized');
                isInitialized = true;
                
                // Identify device (anonymous, no PII)
                // PostHog identify requires a distinct_id (string) as first parameter
                const anonymousId = `device_${process.platform}_${Date.now()}`;
                ph.identify(anonymousId, {
                    app_version: process.env.npm_package_version || 'unknown',
                    platform: process.platform,
                    electron: true,
                });
            },
        });

        // Track app open
        posthog.capture('app_opened', {
            source: 'renderer',
        });

    } catch (error) {
        telemetryLog.error('Failed to initialize renderer telemetry:', error);
    }
}

/**
 * Track an event in the renderer process
 * @param {string} eventName - Event name (e.g., 'scratch_project_opened')
 * @param {object} properties - Event properties (NO PII)
 */
export function trackRendererEvent(eventName, properties = {}) {
    if (!isInitialized) {
        return;
    }

    try {
        posthog.capture(eventName, {
            ...properties,
            source: 'renderer',
        });
        telemetryLog.debug(`Tracked event: ${eventName}`, properties);
    } catch (error) {
        telemetryLog.error(`Failed to track event ${eventName}:`, error);
    }
}

/**
 * Shutdown telemetry (flush events before app close)
 */
export function shutdownRendererTelemetry() {
    if (!isInitialized) {
        return;
    }

    try {
        posthog.capture('app_closed', {
            source: 'renderer',
        });
        
        // PostHog.js automatically flushes on page unload
        telemetryLog.info('Renderer telemetry shutdown');
    } catch (error) {
        telemetryLog.error('Failed to shutdown renderer telemetry:', error);
    }
}

// Export posthog instance for advanced usage
export { posthog };
