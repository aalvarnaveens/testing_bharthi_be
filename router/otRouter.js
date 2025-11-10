const express = require("express");
const router = express.Router();
const {otCheckIn,otCheckOut} = require("../controllers/otController");



router.post("/create-checkin", otCheckIn);
router.post("/create-checkout", otCheckOut);



module.exports = router;
