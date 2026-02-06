const { KiteConnect } = require("kiteconnect");

const API_KEY = process.env.KITE_API_KEY;
const ACCESS_TOKEN = process.env.KITE_ACCESS_TOKEN;

const kc = new KiteConnect({ api_key: API_KEY });
kc.setAccessToken(ACCESS_TOKEN);

async function getCrudeOilInstrument() {
  const instruments = await kc.getInstruments(["MCX"]);

  const crude = instruments.filter(i =>
    i.tradingsymbol &&
    i.exchange === "MCX" &&
    i.tradingsymbol.startsWith("CRUDEOIL") &&
    i.instrument_type === "FUT"
  );

  // Sort by nearest expiry
  crude.sort((a, b) => new Date(a.expiry) - new Date(b.expiry));

  console.log("Nearest Crude Oil Contract:");
  console.log(crude[0]);

  return crude[0];
}

getCrudeOilInstrument().catch(console.error);
