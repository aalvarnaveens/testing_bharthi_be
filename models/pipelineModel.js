const mongoose = require("mongoose")

const pipelineSchema = new mongoose.Schema({
  Date: {
    type: String,
    require: true,
  },
  Notes: {
    type: String,
    require: true,
  },

  departmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Department",
    required: true
  },
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "caseReferral",
    required: true
  },

  currentDoctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,

  },
  type: {
    type: String,
    enum: ["inter", "intra", "higher-center-referral"],
    default: "intra"
  },
  hospitalName: {
    type: String,
  },

  caseClosestatus: {
    type: String,
     enum: ["Not Affordable", "AMA", "IP Discharge"],

  },

}, { timestamps: true })


const pipelineModel = mongoose.model("pipeline", pipelineSchema);

module.exports = pipelineModel;