const mongoose = require("mongoose");

const overtimeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  otCheckInTime: { type: Date},
  otCheckOutTime: { type: Date },
  status: { type: String, enum: ["checked-in", "checked-out"] }
}, { timestamps: true });

module.exports = mongoose.model("Overtime", overtimeSchema);
