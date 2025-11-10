const mongoose = require("mongoose");

const DepartmentCountSchema = new mongoose.Schema(
  {
       DeparmentCount: {
      type: Number, 
      required: true,
      default: 0,
    },
     departmentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Department",
            required: true
        },
  },
  {
    timestamps: true,
  }
);

const DepartmentCountModel = mongoose.model("DepartmentCount", DepartmentCountSchema);

module.exports = DepartmentCountModel;
