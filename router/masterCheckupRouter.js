const express = require("express");
const router = express.Router();
const { createMasterCheckup, getAllMasterCheckups,getMasterCheckupById,deleteMasterCheckupById, approveMasterCheckup,
  rejectMasterCheckup} = require("../controllers/masterCheckupController");
const {jwtVerification} = require("../middleware/JwtVerfication");
// POST -> Create Master Checkup
router.post("/create",jwtVerification(), createMasterCheckup);
router.get("/getall", getAllMasterCheckups);
router.put("/approve/:id",jwtVerification(), approveMasterCheckup);
router.put("/reject/:id",jwtVerification(), rejectMasterCheckup);
router.get("/:id", getMasterCheckupById);
router.delete("/:id", deleteMasterCheckupById);
module.exports = router;
