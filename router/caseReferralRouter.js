const express = require("express");
const router = express.Router();
const {createReferral,updateReferralView,getAllReferrals,getReferralById,getDoctorStats,getForumAndPointsChart,validationRefrral,getStats,updatePointsByPatientId,updateReferralById,deleteReferralById,getReferralsByPhone,getAllReferralsCurrentId,getForumReferrals,getAllReferralsCurrentIdWithRefferalView,getOverallPointsSummary} = require("../controllers/caseReferralController");
const validateCaseReferral = require("../middleware/validateCaseReferral");
const {jwtVerification} = require("../middleware/JwtVerfication");

router.post("/createform",validateCaseReferral, createReferral);
router.post("/validation", validationRefrral);
router.get("/getallreferrals", getAllReferrals); 
router.get("/forumreferrals", getForumReferrals);
router.get("/getStats", getStats);
router.get("/getover_allpoints", getOverallPointsSummary);
router.get("/getForumAndPointsChart", getForumAndPointsChart);
router.get("/getallreferrals/:currentDoctorId", getAllReferralsCurrentId);
router.put("/updateReferralView/:patientId",jwtVerification(["admin","doctor"]),updateReferralView);
router.get("/getallreferralsViewFalse/:currentDoctorId", getAllReferralsCurrentIdWithRefferalView);
router.get("/getallDoctorStates/:currentDoctorId", getDoctorStats);
router.put("/points/:patientId", updatePointsByPatientId);
router.get("/getreferaluser/:phone", getReferralsByPhone);
router.get("/:id", getReferralById);
router.put("/:id",validateCaseReferral, updateReferralById);
router.delete("/:id", deleteReferralById);

module.exports = router;
