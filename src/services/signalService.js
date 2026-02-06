const db = require("../db/db");

function storeMacdSignal({
  symbol,
  interval,
  time,
  signal,
  macd,
  signalLine,
  histogram
}) {
  db.prepare(`
    INSERT INTO macd_signals
    (symbol, interval, time, signal, macd, signal_line, histogram)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    symbol,
    interval,
    time,
    signal,
    macd,
    signalLine,
    histogram
  );
}

module.exports = storeMacdSignal;
