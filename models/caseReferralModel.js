const mongoose = require("mongoose")

const caseReferralSchema = new mongoose.Schema({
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
  ReferencePhone: {
    type: String,
    require: true,
  },
  departmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Department",
    required: true
  },
  patientPhone: {
    type: String,
    require: true,
  },
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  notes: {
    type: String,
  },
  status: {
    type: String,
    enum: ["pending", "complete", "close","ipDishcharge"],
    default: "pending"
  },
  currentDoctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,

  },
  previousDoctorId:{
   type: String,
   
  },
  referalView: {
    type: Boolean,
    default: false,
  },
  Forum: {
    type: String,
    // enum: ["jci", "ima", "yes", "yi", "bni", "rotary", "others"],
  },
  ForumReferredBY: {
    type: String,
    enum: ["In-Side", "Out-Side"],
  },
  ifForum: {
    type: Boolean,
    default: false,
  },
 points: {
  type: Number,
  default: 0,
},
is2x:{
  type: Boolean,
    default: false,
},
createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }


}, { timestamps: true })


const caseReferral = mongoose.model("caseReferral", caseReferralSchema);

module.exports = caseReferral;




