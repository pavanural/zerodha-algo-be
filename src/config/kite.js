const { KiteTicker } = require("kiteconnect");

const API_KEY = process.env.KITE_API_KEY;
const ACCESS_TOKEN = process.env.KITE_ACCESS_TOKEN;
console.log('API_KEY', process.env.KITE_API_KEY);
console.log('ACCESS_TOKEN', process.env.KITE_ACCESS_TOKEN);

const ticker = new KiteTicker({
  api_key: API_KEY,
  access_token: ACCESS_TOKEN
});

module.exports = ticker;
