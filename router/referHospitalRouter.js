const express = require("express");
const router = express.Router();
const {createRefreHospital,getAllRefreHospitals,updateRefreHospitalById,getRefreHospitalById,deleteRefreHospitalById} = require("../controllers/referHospitalController");


router.post("/create-referhospital",createRefreHospital)
router.get("/getall-referhospital", getAllRefreHospitals);
router.get("/:id", getRefreHospitalById);
router.put("/:id", updateRefreHospitalById);
router.delete("/:id", deleteRefreHospitalById);


module.exports = router;