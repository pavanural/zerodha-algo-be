const { KiteConnect } = require("kiteconnect");
const calculateMACD = require("../indicators/macd"); // adjust path if needed

const kc = new KiteConnect({
  api_key: process.env.KITE_API_KEY,
});

kc.setAccessToken(process.env.KITE_ACCESS_TOKEN);

async function getHistoricalCandles(token, interval) {
  try {
    const now = new Date();

    // DATE FORMAT GENERATION FOR HISTORICAL DATA
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const to = `${year}-${month}-${day}`; 
    const from = '2025-12-25';

    const data = await kc.getHistoricalData(
      token,
      interval,
      from,
      to,
      false
    );

    return data.map(c => ({
      time: Math.floor(new Date(c.date).getTime() / 1000),
      open: c.open,
      high: c.high,
      low: c.low,
      close: c.close
    }));
  } catch (e) {
    console.error("Historical fetch failed:", e);
    return [];
  }
}

module.exports = getHistoricalCandles;

