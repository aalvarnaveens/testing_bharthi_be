const express = require("express");
const router = express.Router();
const {createInfinityCircle,validationRefrral,getAllStatus} = require("../controllers/inifinityCircleController");
const validateCaseReferral = require("../middleware/validateCaseReferral");
const {jwtVerification} = require("../middleware/JwtVerfication");

router.post("/createform",validateCaseReferral, createInfinityCircle);
router.get("/getallstatus", getAllStatus); 
router.post("/validation", validationRefrral);
module.exports = router;
