// routes/leaveFormRoutes.js
const express = require("express");
const router = express.Router();
const { createLeaveForm, approveLeave ,getAllLeaves,getLeaveById,deleteLeave,rejectLeave,getAllLeavesMobile,getRecentActivities,getLeaveStatusByUserId} = require("../controllers/leaveFormController");
const { jwtVerification } = require("../middleware/JwtVerfication");
const uploadToS3 = require("../middleware/uploadDocument");

router.post("/create-leave",jwtVerification(),uploadToS3("document"), createLeaveForm);
router.get("/get-all", jwtVerification(["admin", "manager"]), getAllLeaves);
router.get("/get-all-recentActs", jwtVerification(["admin", "manager"]), getRecentActivities);
router.get("/get-all-mobile", jwtVerification(["admin", "manager"]), getAllLeavesMobile);
router.get("/userStatus",jwtVerification(),getLeaveStatusByUserId);
router.get("/:id", jwtVerification(["admin", "manager"]), getLeaveById);
router.put(
  "/approve/:id",
  jwtVerification(["admin", "manager"]), 
  approveLeave
);
router.put(
  "/reject/:id",
  jwtVerification(["admin", "manager"]), 
  rejectLeave
);
router.delete(
  "/delete/:id",
  jwtVerification(["admin", "manager"]), 
  deleteLeave
);



module.exports = router;
