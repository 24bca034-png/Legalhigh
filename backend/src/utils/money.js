function toPaise(amount) {
  return Math.round(Number(amount) * 100);
}

function fromPaise(paise) {
  return Number((paise / 100).toFixed(2));
}

function calculatePercentagePaise(amountPaise, ratePercent) {
  const basisPoints = Math.round(Number(ratePercent) * 100);
  return Math.round((amountPaise * basisPoints) / 10000);
}

module.exports = {
  toPaise,
  fromPaise,
  calculatePercentagePaise,
};
