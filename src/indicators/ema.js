function calculateEMA(candles, period = 21) {
  if (candles.length < period) return [];

  const result = [];
  const multiplier = 2 / (period + 1);

  // first EMA = SMA
  let sum = 0;
  for (let i = 0; i < period; i++) {
    sum += candles[i].close;
  }

  let prevEma = sum / period;

  result.push({
    time: candles[period - 1].time,
    value: +prevEma.toFixed(2)
  });

  for (let i = period; i < candles.length; i++) {
    const ema = (candles[i].close - prevEma) * multiplier + prevEma;

    result.push({
      time: candles[i].time,
      value: +ema.toFixed(2)
    });

    prevEma = ema;
  }

  return result;
}

module.exports = calculateEMA;
