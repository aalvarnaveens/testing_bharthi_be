const express = require("express");
const {CreateForum,getAllForums,deleteForum
 
} = require("../controllers/isForumController");
const router = express.Router();
const { jwtVerification } = require("../middleware/JwtVerfication");

router.post("/create_forum",jwtVerification(["admin"]), CreateForum);
router.get("/get_all", getAllForums);
router.delete("/delete/:id",jwtVerification(["admin"]), deleteForum);
module.exports = router;
