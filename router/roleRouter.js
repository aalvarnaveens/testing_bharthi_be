const express = require("express");
const {CreateRole,getAllRoles,deleteRole
 
} = require("../controllers/roleController");
const router = express.Router();
const { jwtVerification } = require("../middleware/JwtVerfication");

router.post("/create_role",jwtVerification(["admin"]), CreateRole);
router.get("/get_all", getAllRoles);
router.delete("/delete/:id",jwtVerification(["admin"]), deleteRole);

module.exports = router;
