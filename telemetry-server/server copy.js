// server.js
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000; // Change if you want (e.g., 8080)
const LOG_FILE = path.join(__dirname, 'telemetry-events.jsonl');

// Middleware to parse JSON bodies
app.use(express.json());

// GET request – used by your client to check if the server is reachable
app.get('/', (req, res) => {
    res.status(200).send('Telemetry server is online');
    console.log(`[${new Date().toISOString()}] CONNECTIVITY CHECK (GET /)`);
});

// POST request – receives actual telemetry events
app.post('/', (req, res) => {
    const event = req.body;

    if (!event || Object.keys(event).length === 0) {
        return res.status(400).send('Empty payload');
    }

    const timestamp = new Date().toISOString();
    const logLine = `[${timestamp}] RECEIVED EVENT: ${event.name || 'unknown'} | ClientID: ${event.clientID?.slice(0, 8)}... | Project: ${event.projectName || 'N/A'}`;

    console.log(logLine);

    // Append event as JSON line to file
    const jsonLine = JSON.stringify(event) + '\n';
    fs.appendFile(LOG_FILE, jsonLine, (err) => {
        if (err) {
            console.error('Failed to write to log file:', err);
        }
    });

    // Respond with 200 OK so the client knows it succeeded (no retries)
    res.status(200).send('OK');
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
    console.log(`\nTelemetry receiver server running!`);
    console.log(`→ Local: http://localhost:${PORT}`);
    console.log(`→ Logs saved to: ${LOG_FILE}\n`);
    console.log('Waiting for events from Cublocks Desktop...\n');
});