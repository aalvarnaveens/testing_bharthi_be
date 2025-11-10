const mongoose = require("mongoose")

const masterCheckupSchema = new mongoose.Schema({
  patientName: {
    type: String,
    require: true,
  },
  patientAge: {
    type: String,
    require: true,
  },
  patientGender: {
    type: String,
    require: true,
  },
  patientPhone: {
    type: String,
    require: true,
  },
  lab: {
    type: String,
    required: true,
  },
  ReferencePhone: {
    type: String,
    require: true,
  },
  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending"
  },
  deparment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Department",
  },
  checkDeparment: {
    type: String,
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



}, { timestamps: true })


const masterCheckup = mongoose.model("masterCheckup", masterCheckupSchema);

module.exports = masterCheckup;