const mongoose = require("mongoose")

const caseCloseSchema = new mongoose.Schema({
 
  caseClosestatus: {
    type: String,
    enum: ["Not Affordable", "AMA", "IP Discharge"],
    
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
  Notes: {
    type: String,
  },
 

}, { timestamps: true })


const caseClose = mongoose.model("caseClose", caseCloseSchema);

module.exports = caseClose;