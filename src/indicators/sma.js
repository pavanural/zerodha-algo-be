function calculateSMA(candles, period = 21) {
  const result = [];
  
  for (let i = period - 1; i < candles.length; i++) {
    let sum = 0;
    for (let j = i - period + 1; j <= i; j++) {
      sum += candles[j].close;
    }

    result.push({
      time: candles[i].time,
      value: +(sum / period).toFixed(2)
    });
  }

  return result;
}

module.exports = calculateSMA;
