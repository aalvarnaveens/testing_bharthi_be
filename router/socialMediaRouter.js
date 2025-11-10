const express = require("express");
const { createSocialMedia,getAllSocialMedia,getSocialMediaById,deleteSocialMediaById,approveSocialMedia,rejectSocialMedia} = require( "../controllers/socialMediaController");
const uploadToS3 = require("../middleware/uploadDocument");
const router = express.Router();
const {jwtVerification} = require("../middleware/JwtVerfication");





router.post("/create", uploadToS3("screenshot"),jwtVerification(), createSocialMedia);
router.put("/approve/:id",jwtVerification(["admin", "manager"]), approveSocialMedia);
router.put("/reject/:id",jwtVerification(["admin", "manager"]), rejectSocialMedia);
router.get("/getall",jwtVerification(), getAllSocialMedia);
router.get("/:id", getSocialMediaById);
router.delete("/:id", deleteSocialMediaById);
module.exports = router;
