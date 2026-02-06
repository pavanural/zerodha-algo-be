const getHistoricalCandles = require("../services/historicalService");
const calculateSMA = require("../indicators/sma");
const calculateEMA = require("../indicators/ema");
const { generateHistoricalSignals } = require("../utils/signals-utils");

module.exports = (io, instrumentToken) => {
  io.on("connection", async (socket) => {
    console.log("🟢 Frontend connected");

    socket.on("load-history", async (interval) => {
      const map = {
        "3m": "3minute",
        "15m": "15minute",
        "30m": "30minute"
      };

      const candles = await getHistoricalCandles(
        instrumentToken,
        map[interval]
      );

      const signals = generateHistoricalSignals(candles);

      // after you fetch candles
      const sma21 = calculateSMA(candles, 21);

      // after you fetch candles
      const ema21 = calculateEMA(candles, 21);

      console.log("HISTORY COUNT:", candles.length);

      socket.emit("history", {
        interval,
        candles,
        signals,
        sma21,
        ema21,
        // supportResistance
      });
    });


  });
};
