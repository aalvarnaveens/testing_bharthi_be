const asyncHandler = require("../utils/asyncHandler");
const ErrorHandler = require("../utils/ErrorHandler");
const RoleModel = require("../models/roleModel");



exports.CreateRole = asyncHandler(async (req, res, next) => {
  const { role } = req.body;

  const existed = await RoleModel.findOne({ roleName: role });
  if (existed) return next(new ErrorHandler("Role Already Exists", 400));

  const newRole = await RoleModel.create({ roleName: role });
  res.status(201).json({ success: true, newRole });
});




exports.getAllRoles = asyncHandler(async (req, res) => {
  const roles = await RoleModel.find();
  res.json({ success: true, roles });
});




exports.deleteRole = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const deleted = await RoleModel.findByIdAndDelete(id);
  if (!deleted) return next(new ErrorHandler("Role Not Found", 404));
  res.json({ success: true, message: "Role Deleted" });
});