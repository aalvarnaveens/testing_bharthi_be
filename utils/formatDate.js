// utils/formatDate.js
const formatDate = (date) => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = (`0${d.getMonth() + 1}`).slice(-2); // zero-padded
  const day = (`0${d.getDate()}`).slice(-2);        // zero-padded
  return `${year}-${month}-${day}`; // YYYY-MM-DD
};

module.exports = formatDate;