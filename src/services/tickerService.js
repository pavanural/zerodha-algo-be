const ticker = require("../config/kite");
const buildCandle = require("./candleBuilder");
const calculateMACD = require("../indicators/macd");
const storeMacdSignal = require("./signalService");

const calculateSMA = require("../indicators/sma");
const calculateEMA = require("../indicators/ema");
const calculateAO = require("../indicators/awesomeOscillator");

const INSTRUMENT_TOKEN = 256265; // NIFTY
const SYMBOL = "NIFTY";

// store candles per interval
const candleStore = {
  "3m": [],
  "15m": [],
  "30m": []
};

function startTicker(io) {

  ticker.on("connect", () => {
    console.log("✅ Zerodha Ticker Connected");
    ticker.subscribe([INSTRUMENT_TOKEN]);
    ticker.setMode(ticker.modeFull, [INSTRUMENT_TOKEN]);
  });

  ticker.on("ticks", (ticks) => {
    const tick = ticks[0];
    if (!tick) return;

    // console.log("📈 TICK:", tick.last_price);

    ["3m", "15m", "30m"].forEach(interval => {
      const candle = buildCandle(interval, tick);
      if (!candle) return;

      const list = candleStore[interval];
      const last = list[list.length - 1];

      /* AWESOME OSCILLATOR */
      const aoArr = calculateAO(list);
      const aoCurr = aoArr.length ? aoArr[aoArr.length - 1] : null;
      const aoPrev = aoArr.length > 1 ? aoArr[aoArr.length - 2] : null;

      if (aoCurr) {
        io.emit("ao", {
          interval,
          time: aoCurr.time,
          value: aoCurr.value
        });
      }
      /* AWESOME OSCILLATOR END */

      // ✅ ALWAYS emit live candle updates
      io.emit("candles", { [interval]: candle });

      // ⛔ MACD only on candle close
      if (last && last.time === candle.time) return;

      // candle closed
      list.push(candle);
      

      const sma21Arr = calculateSMA(list, 21);
      const ema21Arr = calculateEMA(list, 21);

      const sma21 = sma21Arr.length
        ? sma21Arr[sma21Arr.length - 1].value
        : null;

      const ema21 = ema21Arr.length
        ? ema21Arr[ema21Arr.length - 1].value
        : null;

      // emit both
      if (sma21) {
        console.log("📈 SMA21:", interval, candle.time, sma21.toFixed(2));

        io.emit("sma", {
          interval,
          time: candle.time,
          value: sma21
        });
      }

      if (ema21) {
        console.log("📈 EMA21:", interval, candle.time, ema21.toFixed(2));
        io.emit("ema", {
          interval,
          time: candle.time,
          value: ema21
        });
      }
      


      if (list.length < 35) return;

      const macdData = calculateMACD(list);
      if (macdData.length < 2) return;

      const macdPrev = macdData[macdData.length - 3];
      const macdCurr = macdData[macdData.length - 2];

      // ENTRY candle is AFTER MACD signal
      const entryCandle = list[list.length - 1];

      let signal = null;

      // ✅ BUY: MACD crossover on previous candle
      // ✅ ENTRY: next candle fully above SMA

      if (
        macdPrev.macd < macdPrev.signal &&
        macdCurr.macd > macdCurr.signal &&
        entryCandle.low > ema21 &&
        aoPrev.value < 0 &&
        aoCurr.value > aoPrev.value
      ) {
        signal = "BUY";
      }

      // ✅ SELL: MACD cross down on previous candle
      // ✅ ENTRY: next candle fully below SMA

      if (
        macdPrev.macd > macdPrev.signal &&
        macdCurr.macd < macdCurr.signal &&
        entryCandle.high < ema21 &&
        aoPrev.value > 0 &&
        aoCurr.value < aoPrev.value
      ) {
        signal = "SELL";
      }


      if (!signal) return;

      storeMacdSignal({
        symbol: SYMBOL,
        interval,
        time: curr.time,
        signal,
        macd: curr.macd,
        signalLine: curr.signal,
        histogram: curr.histogram,
        sma21
      });

      io.emit("macd-signal", {
        interval,
        time: curr.time,
        signal
      });

      console.log(
        `📌 ${signal} | ${interval} | close=${candle.close.toFixed(2)} | sma21=${sma21.toFixed(2)}`
      );
    });
  });

  ticker.on("error", (err) => {
    console.error("❌ Kite Ticker Error:", err);
  });

  ticker.on("close", () => {
    console.error("❌ Kite Ticker Closed");
  });

  console.log("➡️ Connecting to Zerodha Ticker...");
  ticker.connect();
}

module.exports = startTicker;
