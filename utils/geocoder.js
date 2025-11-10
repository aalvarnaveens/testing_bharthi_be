const fetch = require("node-fetch"); // add this
const NodeGeocoder = require("node-geocoder");

const geocoder = NodeGeocoder({
  provider: "openstreetmap",
  httpAdapter: "https",
  formatter: null,
  fetch: (url, options) => {
    options.headers = {
      ...options.headers,
      "User-Agent": "BharathiHospital/1.0 (contact: aalvarnaveen8800@gmail.com)",
      "Referer": "https://bharathi-backend.onrender.com"

    };
    return fetch(url, options);
  }
});

module.exports = geocoder;
