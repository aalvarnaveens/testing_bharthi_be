// models/roleModel.js
const mongoose = require("mongoose");

const RoleSchema = new mongoose.Schema(
  {
    roleName: {
      type: String,
      required: true,
      unique: true,
    },
  },
  { timestamps: true }
);

const RoleModel = mongoose.model("Role", RoleSchema);

module.exports = RoleModel;
