/**
 * Sentry crash reporting integration for Cublocks
 * Only enabled in production builds
 */

const Sentry = require('@sentry/electron/main');
const { getLogger } = require('./logger');

const sentryLog = getLogger('main:sentry');

// Default Sentry DSN (can be overridden by environment variable)
const DEFAULT_SENTRY_DSN = 'https://2ae6ebdedc136f645a26a5ca186986aa@o4510497957412864.ingest.de.sentry.io/4510497959116880';

function initSentry() {
    // Only initialize Sentry in production
    if (process.env.NODE_ENV !== 'production') {
        sentryLog.info('[Sentry] Skipped (not production environment)');
        return;
    }

    // Use default DSN if not provided via environment variable
    const sentryDsn = process.env.SENTRY_DSN || DEFAULT_SENTRY_DSN;
    
    if (!sentryDsn) {
        sentryLog.warn('[Sentry] DSN not configured, crash reporting disabled');
        return;
    }

    try {
        Sentry.init({
            dsn: sentryDsn,
            environment: process.env.SENTRY_ENVIRONMENT || 'production',
            
            // Capture 100% of errors (adjust if you get rate limited)
            tracesSampleRate: 1.0,
            
            // Max breadcrumbs to store (logs captured as breadcrumbs)
            maxBreadcrumbs: 100,
            
            // Capture all console levels as breadcrumbs
            integrations: [
                new Sentry.Integrations.Console({
                    levels: ['log', 'info', 'warn', 'error', 'debug']
                }),
            ],
            
            // Strip out PII (Personally Identifiable Information)
            beforeSend(event) {
                // Remove IP addresses (GDPR compliance)
                if (event.user) {
                    delete event.user.ip_address;
                    delete event.user.email;
                }
                
                // Remove file paths that might contain usernames
                if (event.exception?.values) {
                    event.exception.values.forEach(exception => {
                        if (exception.stacktrace?.frames) {
                            exception.stacktrace.frames.forEach(frame => {
                                // Keep only filename, not full path
                                if (frame.filename) {
                                    frame.filename = frame.filename.split('/').pop();
                                }
                            });
                        }
                    });
                }
                
                return event;
            },
            
            // Ignore common non-critical errors
            ignoreErrors: [
                // Browser/Electron specific
                'ResizeObserver loop limit exceeded',
                'Non-Error promise rejection captured',
                // Network errors (expected when offline)
                'NetworkError',
                'fetch failed',
            ],
        });

        sentryLog.info('[Sentry] Initialized successfully');
    } catch (error) {
        sentryLog.error('[Sentry] Failed to initialize:', error);
    }
}

module.exports = { initSentry };
