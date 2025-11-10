const express = require("express");
const {createWhatsapp,getAllWhatsapp,getWhatsappById,deleteWhatsappById,approveWhatsapp,rejectWhatsapp} = require( "../controllers/whatsappController");
const uploadToS3 = require("../middleware/uploadDocument");
const router = express.Router();
const {jwtVerification} = require("../middleware/JwtVerfication");



router.post("/create", uploadToS3("screenshot"),jwtVerification(), createWhatsapp);
router.post("/approve/:id",jwtVerification(["admin"]), approveWhatsapp);
router.post("/reject/:id",jwtVerification(["admin"]), rejectWhatsapp);
router.get("/getall", getAllWhatsapp);
router.get("/:id", getWhatsappById);
router.delete("/:id", deleteWhatsappById);
module.exports = router;
 