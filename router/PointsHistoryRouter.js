const express = require("express");
const router = express.Router();
const { getPointsHistoryByUser,getAllPointsHistory } = require("../controllers/PointsHistoryController");
const { jwtVerification } = require("../middleware/JwtVerfication");
router.get("/getall", getAllPointsHistory);
router.get("/history_mobile",jwtVerification(), getPointsHistoryByUser);

module.exports = router;
