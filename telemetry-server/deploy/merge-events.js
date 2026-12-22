#!/usr/bin/env node
// Merge telemetry data files (for example the old DirectAdmin copy and the new VPS
// file) into one, without duplicates, oldest event first.
//
//   node deploy/merge-events.js old.jsonl telemetry-events.jsonl > merged.jsonl
//
// An event is a duplicate when it has the same "id" (or, for old events without
// an id, the same client, name and time).

const fs = require("fs");

const files = process.argv.slice(2);
if (files.length === 0) {
    console.error("Usage: node deploy/merge-events.js file1.jsonl file2.jsonl ... > merged.jsonl");
    process.exit(1);
}

const seen = new Map();
let read = 0;
let skipped = 0;
for (const file of files) {
    for (const line of fs.readFileSync(file, "utf8").split("\n")) {
        if (!line.trim()) continue;
        let e;
        try {
            e = JSON.parse(line);
        } catch (err) {
            skipped++;
            continue;
        }
        read++;
        const key = e.id || `${e.clientID}|${e.name}|${e.timestamp}`;
        if (!seen.has(key)) seen.set(key, e);
    }
}

const events = Array.from(seen.values()).sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
process.stdout.write(events.map((e) => JSON.stringify(e)).join("\n") + (events.length ? "\n" : ""));
console.error(`Read ${read} events from ${files.length} file(s); wrote ${events.length} (duplicates removed: ${read - events.length}; unreadable lines: ${skipped}).`);
