const express = require("express");
const {
  CreateDepartment,
  updateDepartment,
  getSingleDepartment,
  deleteDepartment,
  getAllDepartment,
  getDoctorsByDepartmentId,
  getLeastDepartments
  
} = require("../controllers/DepartmentController");
const { jwtVerification } = require("../middleware/JwtVerfication");
const router = express.Router();

router.post("/create",jwtVerification(["admin"]), CreateDepartment);
router.get("/get_all", getAllDepartment);
router.get("/getLeastDepartments", getLeastDepartments);
router.get("/dep/:id", getDoctorsByDepartmentId);

router.put("/edit/:id", updateDepartment);
router.get("/:id", getSingleDepartment);
router.delete("/delete/:id",jwtVerification(["admin"]), deleteDepartment);

module.exports = router;
