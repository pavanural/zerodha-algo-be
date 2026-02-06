const Database = require("better-sqlite3");

const db = new Database("signals.db");

db.prepare(`
  CREATE TABLE IF NOT EXISTS macd_signals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    symbol TEXT,
    interval TEXT,
    time INTEGER,
    signal TEXT,
    macd REAL,
    signal_line REAL,
    histogram REAL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`).run();

module.exports = db;
