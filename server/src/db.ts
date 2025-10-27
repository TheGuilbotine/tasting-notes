import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

// // We store the DB file under ../data/app.db relative to this file at runtime.
// const dbPath = path.join(__dirname, "..", "data", "app.db");
//
// // Ensure the data directory exists
// fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const isTest = process.env.NODE_ENV === "test";

const dbPath = isTest
    ? ":memory:" // SQLite in RAM for tests — no file written
    : path.join(__dirname, "..", "data", "app.db");

// Ensure the folder exists only in non-test mode
if (!isTest) fs.mkdirSync(path.dirname(dbPath), { recursive: true });

// Open (or create) the SQLite database
export const db = new Database(dbPath);

// --- Migration: create schema if it doesn't exist yet ---
db.exec(`
  CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    wine TEXT NOT NULL,
    rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
    notes TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

// --- Seed: add one row if table is empty (handy for first run) ---
if (!isTest) {
    const row = db.prepare(`SELECT COUNT(*) as c FROM notes`).get() as { c: number };
    if (row.c === 0) {
        db.prepare(`INSERT INTO notes (wine, rating, notes) VALUES (?, ?, ?)`)
            .run("Seed Beaujolais", 4, "Smooth, fresh and plummy");
    }
}