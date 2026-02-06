const calculateAO = require("../indicators/awesomeOscillator");
const calculateSMA = require("../indicators/sma");
const calculateMACD = require("../indicators/macd");

// Used ONLY for backtesting / plotting
function generateHistoricalSignals(candles) {
  if (candles.length < 35) return [];

  const macd = calculateMACD(candles);
  const aoArr = calculateAO(candles);
  const sma21Arr = calculateSMA(candles, 21);

  const signals = [];

  for (let i = 1; i < macd.length; i++) {
    const prevMACD = macd[i - 1];
    const currMACD = macd[i];

    const prevAO = aoArr[i - 1];
    const currAO = aoArr[i];

    const currSMA21 = sma21Arr[i];
    const candle = candles[i];
    if (
      !prevMACD ||
      !currMACD ||
      prevAO == null ||
      currAO == null 
      // currSMA21 == null
    ) {
      continue;
    }

    /** ---------------- BUY CONDITIONS ---------------- */
    const macdBuy =
      prevMACD.macd < prevMACD.signal &&
      currMACD.macd > currMACD.signal;

    const aoBuy = currAO.value > 0 && currAO.value > prevAO.value; // AO rising
    const priceAboveSMA = candle.close > currSMA21.value && candle.open > currSMA21.value;

    if (macdBuy
      && aoBuy
      // && priceAboveSMA
    ) {
      signals.push({ time: currMACD.time, signal: "BUY" });
      continue;
    }

    /** ---------------- SELL CONDITIONS ---------------- */
    const macdSell =
      prevMACD.macd > prevMACD.signal &&
      currMACD.macd < currMACD.signal;
    const aoSell = currAO.value < 0 && currAO.value < prevAO.value; // AO falling
    const priceBelowSMA = candle.close < currSMA21.value && candle.open < currSMA21.value;
    if (
      macdSell
      && aoSell 
      // && priceBelowSMA
    ) {
      signals.push({ time: currMACD.time, signal: "SELL" });
    }
  }

  return signals;
}

module.exports.generateHistoricalSignals = generateHistoricalSignals;

// Used ONLY for live trading decision
function generateCurrentSignals(list) {
    if (list.length < 35) return [];
    const macdData = calculateMACD(list);
    if (macdData.length < 2) return;

    const macdPrev = macdData[macdData.length - 3]; // closed
    const macdCurr = macdData[macdData.length - 2]; // closed

    // ENTRY candle is AFTER MACD signal
    const entryCandle = list[list.length - 1]; // forming

    let signal = null;

    // ✅ BUY: MACD crossover on previous candle
    // ✅ ENTRY: next candle fully above SMA

    if (
    macdPrev.macd < macdPrev.signal &&
    macdCurr.macd > macdCurr.signal
    // entryCandle.low > ema21 &&
    // aoPrev.value < 0 &&
    // aoCurr.value > aoPrev.value
    ) {
        return { signal: "BUY", time: entryCandle.time };
    }

    // ✅ SELL: MACD cross down on previous candle
    // ✅ ENTRY: next candle fully below SMA

    if (
    macdPrev.macd > macdPrev.signal &&
    macdCurr.macd < macdCurr.signal
    // entryCandle.high < ema21 &&
    // aoPrev.value > 0 &&
    // aoCurr.value < aoPrev.value
    ) {
        return { signal: "SELL", time: entryCandle.time };
    }
}

module.exports.generateCurrentSignals = generateCurrentSignals;