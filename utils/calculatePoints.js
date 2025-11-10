function calculatePoints(amount, percentage = 2) {
  return (amount * percentage) / 100;
}

module.exports = calculatePoints;