const express = require("express");
const {
  LoginUser,
  Myprofile,
  Userlogout,
  CreaterUser,
  getUsers,
  deleteUserById,
  updateUserById,
  getUserById,
  activeInactive,
  updateUserProfile,
  sendOtpController,
  verifyOtpController,
  highgestUserPoint,
  getUserStats,
  changePasswordFirstLogin,
  refreshToken,
  skip,
  forgetPassword,
  uploadImage,
} = require("../controllers/userController");
const { jwtVerification } = require("../middleware/JwtVerfication");
const { userValidationRegister } = require("../validators/userValidator");
const { validateRequest } = require("../middleware/validationMiddleware");
const uploadS3 = require("../middleware/multer");
const router = express.Router();



// otp
router.post("/send-otp", sendOtpController);
router.post("/verify-otp", verifyOtpController);

// new user to create new password
router.post("/newuser", jwtVerification(), changePasswordFirstLogin);
// refresh token
router.post("/refreshToken", refreshToken);
router.put("/skip", jwtVerification(), skip);
router.post("/login", LoginUser);
router.post(
  "/create-user",
  uploadS3,jwtVerification(["admin"]),
  validateRequest(userValidationRegister),
  CreaterUser
);
router.get("/profile", jwtVerification(), Myprofile);
router.get("/getUserStats",  getUserStats);
router.get("/getusers", getUsers);
router.get("/highgestUserPoint", highgestUserPoint);
router.get("/logout", Userlogout);
router.put("/forgetPassword/:id",jwtVerification(["admin"]), forgetPassword);
router.get("/:id", getUserById);
router.delete("/:id", deleteUserById);
router.put("/activeInactive/:id",jwtVerification(["admin"]), activeInactive);
router.put("/:id",jwtVerification(["admin"]), uploadS3,updateUserById);
router.put("/userprofile/:id",jwtVerification(), uploadS3,updateUserProfile);

module.exports = router;
