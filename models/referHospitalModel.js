const mongoose = require("mongoose")

const refreHospitalSchema = new mongoose.Schema({
    hospitalName: {
        type: String,
        require: true,
    },
    date: {
        type: String,
        require: true,
    },

    notes: {
        type: String,             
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

}, { timestamps: true })


const caseReferral = mongoose.model("refreHospital", refreHospitalSchema);

module.exports = caseReferral;