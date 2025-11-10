const express = require("express");
const router = express.Router();
const {createPipeline,getReferralByPatientId,getReferralByPatientIdByMobile} = require("../controllers/pipelineController");
const { jwtVerification } = require("../middleware/JwtVerfication");


router.post("/createpipeline",jwtVerification(["doctor","admin"]), createPipeline);
router.get("/mobile/:patientId", getReferralByPatientIdByMobile);
router.get("/patient/:patientId", getReferralByPatientId);


module.exports = router;