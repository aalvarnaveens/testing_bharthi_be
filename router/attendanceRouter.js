const express = require('express');
const { getUserAttendance,userStatus } = require('../controllers/attendanceController');


const router = express.Router();


router.get("/week/:employeeId",getUserAttendance)



module.exports = router;