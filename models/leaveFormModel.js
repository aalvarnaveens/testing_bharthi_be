const mongoose = require("mongoose");

const LeaveFormSchema = new mongoose.Schema({
  LeaveType: {
    type: String,
    required: true,
    enum:["Sick Leave","Casual Leave","Paid Leave","Emergency Leave"]
  },
  date: {
    type:[String],
    required: true,
  },
  reason: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ["Pending", "Approved", "Rejected"],
    default: "Pending",
  },
  deparment:{
type: String,
 required: true,
  },
  requestedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
  },
  approvedAt: {
    type: Date,
    default: null,
  },
    rejectedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
  },
  rejectedAt: {
    type: Date,
    default: null,
  },
  document:{
    type:String,
  }
}, { timestamps: true });

const LeaveForm = mongoose.model("LeaveForm", LeaveFormSchema);
module.exports = LeaveForm;
