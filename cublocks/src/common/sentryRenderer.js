/**
 * Sentry crash reporting for renderer process (React UI)
 * Captures React errors, unhandled promises, and user feedback
 */

const Sentry = require('@sentry/electron/renderer');
const { getLogger } = require('./logger');

const sentryLog = getLogger('renderer:sentry');

function initRendererSentry() {
    // Only initialize in production
    if (process.env.NODE_ENV !== 'production') {
        sentryLog.info('[Sentry Renderer] Skipped (not production environment)');
        return;
    }

    // Require DSN to be configured
    if (!process.env.SENTRY_DSN) {
        sentryLog.warn('[Sentry Renderer] DSN not configured, crash reporting disabled');
        return;
    }

    try {
        Sentry.init({
            // Performance monitoring (tracks UI responsiveness)
            tracesSampleRate: 1.0,  // 100% in production (adjust if too many events)
            
            // Session replay - records user interactions before crash
            replaysSessionSampleRate: 0.1,  // Record 10% of normal sessions
            replaysOnErrorSampleRate: 1.0,   // Record 100% of error sessions
            
            // Privacy: DO NOT send PII (student names, emails, IPs)
            sendDefaultPii: false,  // IMPORTANT: Keep this false for schools
            
            // Max breadcrumbs to store (logs captured as breadcrumbs)
            maxBreadcrumbs: 100,
            
            integrations: [
                // Capture console logs as breadcrumbs
                new Sentry.Integrations.Breadcrumbs({
                    console: true,  // Capture console.log/warn/error
                    dom: true,      // Capture DOM events (clicks, etc)
                    fetch: true,    // Capture network requests
                    history: true,  // Capture navigation
                }),
                
                // Track page loads and navigation performance
                Sentry.browserTracingIntegration(),
                
                // Record user sessions (video replay of what happened)
                Sentry.replayIntegration({
                    // Privacy: Mask all text input by default
                    maskAllText: true,
                    maskAllInputs: true,
                    blockAllMedia: true,
                }),
                
                // User feedback widget (optional - allows users to report bugs)
                Sentry.feedbackIntegration({
                    colorScheme: "system",
                    // Show after crashes
                    autoInject: false,  // Don't show automatically, only on crashes
                }),
            ],
            
            // Enable console logs to be sent to Sentry
            _experiments: { 
                enableLogs: true 
            },
            
            // Filter out sensitive data
            beforeSend(event) {
                // Remove student/teacher names from error messages
                if (event.message) {
                    event.message = event.message.replace(/\b[A-Z][a-z]+ [A-Z][a-z]+\b/g, '[NAME]');
                }
                
                // Remove file paths with usernames
                if (event.exception?.values) {
                    event.exception.values.forEach(exception => {
                        if (exception.stacktrace?.frames) {
                            exception.stacktrace.frames.forEach(frame => {
                                if (frame.filename) {
                                    // Keep only filename, not full path
                                    frame.filename = frame.filename.split('/').pop();
                                }
                            });
                        }
                    });
                }
                
                return event;
            },
        });

        sentryLog.info('[Sentry Renderer] Initialized successfully');
    } catch (error) {
        sentryLog.error('[Sentry Renderer] Failed to initialize:', error);
    }
}

module.exports = { initRendererSentry };
