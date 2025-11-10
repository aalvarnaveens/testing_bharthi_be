const express = require("express");
const { CreateC2C,approveC2C,rejectC2C, getAllC2C,getc2cStatusByUserId,getAllC2cs,getRecentActivities,updatePointsByPatientId } = require("../controllers/C2CController");
const uploadToS3 = require("../middleware/uploadDocument");
const { jwtVerification } = require("../middleware/JwtVerfication");
const router = express.Router();

router.post("/create", uploadToS3("site_photo"),jwtVerification(), CreateC2C);
router.get("/c2cstatus",jwtVerification(), getc2cStatusByUserId);
router.get("/getall_admin", jwtVerification(["admin", "manager"]), getAllC2cs);
router.get("/recent_act", jwtVerification(["admin", "manager"]), getRecentActivities);
router.put("/points/:patientId", updatePointsByPatientId);
router.put("/approve/:id", jwtVerification(["admin", "manager"]) , approveC2C);
router.put("/reject/:id",  jwtVerification(["admin", "manager"]), rejectC2C);
router.get("/all", jwtVerification(["admin", "manager"]), getAllC2C);




module.exports = router;