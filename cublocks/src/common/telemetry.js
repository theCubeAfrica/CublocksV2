/**
 * Privacy-First Analytics for Cublocks
 * Tracks anonymous usage metrics for investor reporting
 * GDPR/COPPA/FERPA compliant - NO PII collected
 * 
 * OFFLINE-FIRST DESIGN:
 * - Stores events locally in JSON files
 * - Syncs to PostHog when internet available
 * - Works 100% offline for schools/remote areas
 * - Manual export for investor reports
 */

const posthog = require('posthog-node');
const { machineIdSync } = require('node-machine-id');
const { getLogger } = require('./logger');
const fs = require('fs');
const path = require('path');
const { app } = require('electron');

const telemetryLog = getLogger('main:telemetry');

let posthogClient = null;
let isEnabled = false;
let anonymousDeviceId = null;
let localStoragePath = null;
let offlineMode = false;
let syncInterval = null;

/**
 * Initialize telemetry (call once on app start)
 * Works offline - stores events locally
 */
function initTelemetry() {
    // Check if user opted out
    if (process.env.ENABLE_TELEMETRY === 'false') {
        telemetryLog.info('Telemetry disabled (user opt-out)');
        return;
    }

    try {
        // Setup local storage directory (always works, even offline)
        const userDataPath = app.getPath('userData');
        localStoragePath = path.join(userDataPath, 'telemetry');
        
        // Create directory if it doesn't exist
        if (!fs.existsSync(localStoragePath)) {
            fs.mkdirSync(localStoragePath, { recursive: true });
        }

        // Generate anonymous device ID (persistent across sessions)
        anonymousDeviceId = generateAnonymousId();
        
        isEnabled = true;
        telemetryLog.info(`Telemetry initialized (offline-first mode)`);
        telemetryLog.info(`Local storage: ${localStoragePath}`);

        // Try to initialize PostHog (optional - works offline if this fails)
        if (process.env.NODE_ENV === 'production' && process.env.POSTHOG_API_KEY) {
            try {
                posthogClient = new posthog.PostHog(
                    process.env.POSTHOG_API_KEY,
                    {
                        host: process.env.POSTHOG_HOST || 'https://app.posthog.com',
                        flushAt: 20,
                        flushInterval: 10000,
                    }
                );
                telemetryLog.info('PostHog client initialized (will sync when online)');
            } catch (error) {
                telemetryLog.warn('PostHog unavailable, using offline-only mode:', error.message);
                offlineMode = true;
            }
        } else {
            telemetryLog.info('Running in offline-only mode (development or no API key)');
            offlineMode = true;
        }

        // Track app launch
        trackEvent('app_launched', {
            platform: process.platform,
            arch: process.arch,
            app_version: process.env.npm_package_version || 'unknown',
        });

        // Start background sync (tries to sync every 5 minutes)
        startBackgroundSync();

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
 * Track an event (works offline!)
 * @param {string} eventName - Event name (e.g., "code_executed", "block_added")
 * @param {object} properties - Event properties (NO PII!)
 */
function trackEvent(eventName, properties = {}) {
    if (!isEnabled) return;

    try {
        // Add standard properties
        const enrichedProperties = {
            ...properties,
            platform: process.platform,
            app_version: process.env.npm_package_version || 'unknown',
            timestamp: new Date().toISOString(),
            device_id: anonymousDeviceId,
        };

        const event = {
            distinctId: anonymousDeviceId,
            event: eventName,
            properties: enrichedProperties,
            timestamp: Date.now(),
        };

        // ALWAYS save to local storage (works offline)
        saveEventLocally(event);

        // Try to send to PostHog if online
        if (posthogClient && !offlineMode) {
            try {
                // PostHog API expects: { distinctId, event, properties }
                posthogClient.capture({
                    distinctId: event.distinctId,
                    event: event.event,
                    properties: event.properties
                });
                telemetryLog.debug(`Event tracked online: ${eventName}`);
            } catch (error) {
                telemetryLog.warn(`Failed to send event online, saved locally: ${error.message}`);
            }
        } else {
            telemetryLog.debug(`Event saved offline: ${eventName}`);
        }

    } catch (error) {
        telemetryLog.error('Failed to track event:', error);
    }
}

/**
 * Save event to local JSON file (offline storage)
 */
function saveEventLocally(event) {
    try {
        // Create daily log file (easier to manage)
        const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
        const logFile = path.join(localStoragePath, `events_${today}.json`);

        // Read existing events or create new array
        let events = [];
        if (fs.existsSync(logFile)) {
            const content = fs.readFileSync(logFile, 'utf8');
            events = JSON.parse(content);
        }

        // Append new event
        events.push(event);

        // Write back to file
        fs.writeFileSync(logFile, JSON.stringify(events, null, 2));

    } catch (error) {
        telemetryLog.error('Failed to save event locally:', error);
    }
}

/**
 * Check internet connectivity
 */
async function checkInternetConnection() {
    try {
        const dns = require('dns').promises;
        await dns.lookup('google.com');
        return true;
    } catch (error) {
        return false;
    }
}

/**
 * Sync local events to PostHog (when internet available)
 */
async function syncLocalEvents() {
    if (!posthogClient || offlineMode) return;

    try {
        // Check internet connectivity first
        const isOnline = await checkInternetConnection();
        if (!isOnline) {
            telemetryLog.debug('Offline - skipping sync');
            return;
        }

        // Get all event files
        const files = fs.readdirSync(localStoragePath)
            .filter(f => f.startsWith('events_') && f.endsWith('.json'));

        if (files.length === 0) {
            telemetryLog.debug('No offline events to sync');
            return;
        }

        telemetryLog.info(`Syncing ${files.length} event files to PostHog...`);

        let totalSynced = 0;
        for (const file of files) {
            const filePath = path.join(localStoragePath, file);
            
            try {
                const content = fs.readFileSync(filePath, 'utf8');
                const events = JSON.parse(content);

                // Send events to PostHog
                for (const event of events) {
                    // PostHog API expects: { distinctId, event, properties }
                    posthogClient.capture({
                        distinctId: event.distinctId,
                        event: event.event,
                        properties: event.properties
                    });
                }

                totalSynced += events.length;

                // Archive synced file (don't delete - keep for manual export)
                const archiveDir = path.join(localStoragePath, 'synced');
                if (!fs.existsSync(archiveDir)) {
                    fs.mkdirSync(archiveDir, { recursive: true });
                }
                fs.renameSync(filePath, path.join(archiveDir, file));

            } catch (error) {
                telemetryLog.error(`Failed to sync ${file}:`, error);
            }
        }

        if (totalSynced > 0) {
            telemetryLog.info(`Successfully synced ${totalSynced} events`);
        }

    } catch (error) {
        telemetryLog.error('Failed to sync local events:', error);
    }
}

/**
 * Start background sync (tries every 5 minutes)
 */
function startBackgroundSync() {
    // Sync immediately on startup
    setTimeout(() => syncLocalEvents(), 30000); // Wait 30s after startup

    // Then sync every 5 minutes
    syncInterval = setInterval(() => {
        syncLocalEvents();
    }, 5 * 60 * 1000); // 5 minutes
}

/**
 * Export local events for manual delivery to investors
 * Returns path to exported CSV file
 */
function exportEventsForInvestors() {
    try {
        const exportPath = path.join(localStoragePath, 'investor_export');
        if (!fs.existsSync(exportPath)) {
            fs.mkdirSync(exportPath, { recursive: true });
        }

        // Get all event files (including synced)
        const eventFiles = [];
        const mainDir = fs.readdirSync(localStoragePath)
            .filter(f => f.startsWith('events_') && f.endsWith('.json'))
            .map(f => path.join(localStoragePath, f));
        
        const syncedDir = path.join(localStoragePath, 'synced');
        if (fs.existsSync(syncedDir)) {
            const syncedFiles = fs.readdirSync(syncedDir)
                .filter(f => f.startsWith('events_') && f.endsWith('.json'))
                .map(f => path.join(syncedDir, f));
            eventFiles.push(...syncedFiles);
        }
        eventFiles.push(...mainDir);

        // Combine all events
        let allEvents = [];
        for (const file of eventFiles) {
            const content = fs.readFileSync(file, 'utf8');
            const events = JSON.parse(content);
            allEvents = allEvents.concat(events);
        }

        if (allEvents.length === 0) {
            telemetryLog.warn('No events to export');
            return null;
        }

        // Create CSV
        const csvLines = ['Event,Timestamp,Platform,App Version,Properties'];
        for (const event of allEvents) {
            const props = JSON.stringify(event.properties).replace(/"/g, '""');
            csvLines.push(
                `"${event.event}","${event.properties.timestamp}","${event.properties.platform}","${event.properties.app_version}","${props}"`
            );
        }

        // Write CSV file
        const csvFile = path.join(exportPath, `cublocks_analytics_${Date.now()}.csv`);
        fs.writeFileSync(csvFile, csvLines.join('\n'));

        // Create summary report
        const summary = generateSummaryReport(allEvents);
        const summaryFile = path.join(exportPath, `summary_${Date.now()}.txt`);
        fs.writeFileSync(summaryFile, summary);

        telemetryLog.info(`Exported ${allEvents.length} events to ${csvFile}`);
        return { csv: csvFile, summary: summaryFile };

    } catch (error) {
        telemetryLog.error('Failed to export events:', error);
        return null;
    }
}

/**
 * Generate investor summary report
 */
function generateSummaryReport(events) {
    const uniqueDevices = new Set(events.map(e => e.distinctId)).size;
    const dateRange = {
        start: new Date(Math.min(...events.map(e => e.timestamp))),
        end: new Date(Math.max(...events.map(e => e.timestamp))),
    };
    
    const eventCounts = {};
    events.forEach(e => {
        eventCounts[e.event] = (eventCounts[e.event] || 0) + 1;
    });

    const platforms = {};
    events.forEach(e => {
        const platform = e.properties.platform;
        platforms[platform] = (platforms[platform] || 0) + 1;
    });

    return `
CUBLOCKS ANALYTICS SUMMARY
Generated: ${new Date().toISOString()}

OVERVIEW
========
Total Events: ${events.length}
Unique Devices: ${uniqueDevices}
Date Range: ${dateRange.start.toLocaleDateString()} - ${dateRange.end.toLocaleDateString()}
Days Active: ${Math.ceil((dateRange.end - dateRange.start) / (1000 * 60 * 60 * 24))}

EVENT BREAKDOWN
===============
${Object.entries(eventCounts).map(([event, count]) => `${event}: ${count}`).join('\n')}

PLATFORM DISTRIBUTION
=====================
${Object.entries(platforms).map(([platform, count]) => `${platform}: ${count} events`).join('\n')}

INVESTOR METRICS
================
Daily Active Devices (approx): ${Math.ceil(uniqueDevices / Math.max(1, Math.ceil((dateRange.end - dateRange.start) / (1000 * 60 * 60 * 24))))}
Device Connections: ${eventCounts['device_connected'] || 0}
Code Executions: ${eventCounts['code_executed'] || 0}
Blockly Code Generated: ${eventCounts['blockly_code_generated'] || 0}
Success Rate: ${((eventCounts['code_executed'] || 0) / Math.max(1, (eventCounts['code_executed'] || 0) + (eventCounts['code_execution_failed'] || 0)) * 100).toFixed(1)}%
`;
}

/**
 * Track app close (flush remaining events)
 */
async function shutdownTelemetry() {
    if (!isEnabled) return;

    try {
        // Stop background sync
        if (syncInterval) {
            clearInterval(syncInterval);
        }

        trackEvent('app_closed');
        
        // Try final sync
        await syncLocalEvents();

        // Flush PostHog if available
        if (posthogClient) {
            await posthogClient.shutdown();
        }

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
    exportEventsForInvestors,
    syncLocalEvents,
    getStoragePath: () => localStoragePath,
    isEnabled: () => isEnabled,
};
