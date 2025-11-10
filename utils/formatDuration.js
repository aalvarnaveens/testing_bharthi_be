function formatDuration(durationInMs) {
  const seconds = Math.floor((durationInMs / 1000) % 60);
  const minutes = Math.floor((durationInMs / (1000 * 60)) % 60);
  const hours = Math.floor((durationInMs / (1000 * 60 * 60)) % 24);
  const days = Math.floor(durationInMs / (1000 * 60 * 60 * 24));

  return `${days}d ${hours}h ${minutes}m ${seconds}s`;
}

module.exports = formatDuration;
