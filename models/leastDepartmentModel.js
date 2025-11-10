// models/leastDepartmentModel.js
const mongoose = require("mongoose");

const LeastDepartmentSchema = new mongoose.Schema(
  {
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      required: true,
    },
    Count: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const LeastDepartmentModel = mongoose.model("LeastDepartment", LeastDepartmentSchema);

module.exports = LeastDepartmentModel;
