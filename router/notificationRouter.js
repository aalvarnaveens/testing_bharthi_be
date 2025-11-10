
const express = require('express');
const router = express.Router();
const { jwtVerification } = require("../middleware/JwtVerfication");
const {getNotificationsByUserId} = require('../controllers/notificationController');


router.get('/user_summary',jwtVerification(["doctor"]), getNotificationsByUserId);

module.exports = router;

