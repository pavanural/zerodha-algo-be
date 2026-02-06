function calculateAO(candles) {
  if (candles.length < 34) return [];

  const medianPrices = candles.map(c => (c.high + c.low) / 2);

  const sma = (data, period, index) => {
    let sum = 0;
    for (let i = index - period + 1; i <= index; i++) {
      sum += data[i];
    }
    return sum / period;
  };

  const result = [];

  for (let i = 33; i < candles.length; i++) {
    const sma5 = sma(medianPrices, 5, i);
    const sma34 = sma(medianPrices, 34, i);

    const ao = sma5 - sma34;

    result.push({
      time: candles[i].time,
      value: +ao.toFixed(2)
    });
  }

  return result;
}

module.exports = calculateAO;
