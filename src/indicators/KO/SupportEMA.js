function calculateEMAFromValues(data, period) {
  const k = 2 / (period + 1);
  const emaArr = [];

  let emaPrev = data[0].value;

  for (let i = 0; i < data.length; i++) {
    const { time, value } = data[i];

    emaPrev = i === 0 ? value : value * k + emaPrev * (1 - k);

    emaArr.push({
      time,
      value: emaPrev
    });
  }

  return emaArr;
}

module.exports = calculateEMAFromValues;