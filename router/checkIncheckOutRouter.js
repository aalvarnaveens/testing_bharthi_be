const express = require("express");
const router = express.Router();
const {checkIn,checkOut,getAll} = require("../controllers/checkIncheckOutCnotroller");
const upload = require("../middleware/checkInMulter");


router.post("/create-checkin",upload, checkIn);
router.post("/create-checkout", checkOut);
router.get("/getall", getAll);



module.exports = router;
