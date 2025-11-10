const mongoose = require("mongoose");

const DepartmentSchema = new mongoose.Schema(
  {
    DepartmentName: {
      type: String,
      require: true,
      unique:true,
    },
  },
  {
    timestamps: true,
  }
);

const DepartmentModel = mongoose.model("Department", DepartmentSchema);

module.exports = DepartmentModel;
