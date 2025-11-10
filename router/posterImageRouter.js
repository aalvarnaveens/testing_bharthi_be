const express = require("express");
const {CreaterPosterImage,getAllPosterImages,getPosterImageById,deletePosterImageById } = require("../controllers/posterImageController");
const uploadToS3 = require("../middleware/uploadDocument");
const { jwtVerification } = require("../middleware/JwtVerfication");
const router = express.Router();

router.post("/create", uploadToS3("posterImage"),jwtVerification(), CreaterPosterImage);

router.get("/getAll", getAllPosterImages);


router.get("/:id", getPosterImageById);


router.delete("/:id", deletePosterImageById);


module.exports = router;