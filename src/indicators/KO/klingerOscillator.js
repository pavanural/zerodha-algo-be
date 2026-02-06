// klingerOscillator.js
const calculateEMAFromValues = require("./SupportEMA");

const calculateKlingerOscillator = (
  candles,
  fastPeriod = 34,
  slowPeriod = 55,
  signalPeriod = 13
) => {
  if (candles.length < slowPeriod) return [];

  const vfArr = [];
  const result = [];

  let prevTrend = 0;
  let prevHLC = 0;

  // Step 1: Calculate Volume Force (VF)
  for (let i = 0; i < candles.length; i++) {
    const { high, low, close, volume, time } = candles[i];

    const hlc = high + low + close;
    const trend = hlc > prevHLC ? 1 : hlc < prevHLC ? -1 : prevTrend;

    let vf = 0;
    if (i > 0) {
      vf = volume * trend;
    }

    vfArr.push({ time, value: vf });

    prevTrend = trend;
    prevHLC = hlc;
  }

  // Step 2: EMA calculations
  const fastEMA = calculateEMAFromValues(vfArr, fastPeriod);
  const slowEMA = calculateEMAFromValues(vfArr, slowPeriod);

  // Step 3: Klinger Oscillator (KO)
  const koArr = new Map();

  for (const f of fastEMA) {
    const s = slowEMA.find(e => e.time === f.time);
    if (!s) continue;

    koArr.set(f.time, f.value - s.value);
  }

  // Step 4: Signal line
  const koSeries = Array.from(koArr.entries()).map(([time, value]) => ({
    time,
    value
  }));

  const signalEMA = calculateEMAFromValues(koSeries, signalPeriod);
  const signalMap = new Map(signalEMA.map(s => [s.time, s.value]));

  // Final output
  for (const { time, value } of koSeries) {
    const signal = signalMap.get(time);
    if (signal == null) continue;

    result.push({
      time,
      klinger: value,
      signal
    });
  }
  console.log(result);
  return result;
}

module.exports = calculateKlingerOscillator;