/**
 * MACD Indicator
 * Uses standard periods: 12, 26, 9
 * Input: array of candles [{ time, close }]
 * Output: array [{ time, macd, signal, histogram }]
 */

function calculateEMA(values, period) {
  const k = 2 / (period + 1);
  let ema = values[0];
  const result = [ema];

  for (let i = 1; i < values.length; i++) {
    ema = values[i] * k + ema * (1 - k);
    result.push(ema);
  }

  return result;
}

function calculateMACD(candles, fast = 12, slow = 26, signal = 9) {
  if (!candles || candles.length < slow) return [];

  const closes = candles.map(c => c.close);

  const fastEMA = calculateEMA(closes, fast);
  const slowEMA = calculateEMA(closes, slow);

  const macdLine = fastEMA.map((v, i) => v - slowEMA[i]);

  const signalLine = calculateEMA(macdLine.slice(slow - 1), signal);

  const result = [];

  for (let i = slow - 1; i < candles.length; i++) {
    const macd = macdLine[i];
    const signalValue = signalLine[i - (slow - 1)];
    const histogram = macd - signalValue;

    result.push({
      time: candles[i].time,
      macd,
      signal: signalValue,
      histogram
    });
  }

  return result;
}

module.exports = calculateMACD;
