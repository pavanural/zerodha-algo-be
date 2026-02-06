const candles = {
  "3m": new Map(),
  "15m": new Map(),
  "30m": new Map()
};

function getBucket(interval, timestamp) {
  // Zerodha tick.timestamp is already a Date object
  const date = new Date(timestamp);
  const minutes = date.getMinutes();

  if (interval === "3m") {
    date.setMinutes(minutes - (minutes % 3), 0, 0);
  } else if (interval === "15m") {
    date.setMinutes(minutes - (minutes % 15), 0, 0);
  } else if (interval === "30m") {
    date.setMinutes(minutes - (minutes % 30), 0, 0);
  }

  // ✅ return UNIX time in SECONDS (lightweight-charts expects this)
  return Math.floor(date.getTime() / 1000);
}

function buildCandle(interval, tick) {
  // const bucket = getBucket(interval, tick.timestamp);
  const bucket = getBucket(interval, tick.exchange_timestamp);

  let candle = candles[interval].get(bucket);

  if (!candle) {
    candle = {
      time: bucket, // ✅ FIXED (NO /1000)
      open: tick.last_price,
      high: tick.last_price,
      low: tick.last_price,
      close: tick.last_price
    };
    candles[interval].set(bucket, candle);
  } else {
    candle.high = Math.max(candle.high, tick.last_price);
    candle.low = Math.min(candle.low, tick.last_price);
    candle.close = tick.last_price;
  }

  return { ...candle };
}

module.exports = buildCandle;
