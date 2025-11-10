const mongoose = require("mongoose")

const campaignSchema = new mongoose.Schema({
    name: {
        type: String,
        require: true,
    },
    date: {
        type: String,
        require: true,
    },
    Forum: {
        type: String,
        enum: ["jci", "ima", "yes", "yi", "bni", "rotary", "others"],
    },

    campaign: {
        type: String,
    },
    departmentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Department",
        required: true
    },
    notes: {
        type: String,
    },

}, { timestamps: true })


const campaign = mongoose.model("campaign", campaignSchema);

module.exports = campaign;