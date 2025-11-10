const mongoose = require("mongoose");

const checkInOutSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  
  checkInTime: Date,
  checkOutTime: Date,
  status: {
    type: String,
    enum: ["checked-in", "checked-out"],
  },
  type:{
    type:String,
     enum: ["manual", "auto"]
  },

  checkInLatitude: String,
  checkInLongitude: String,
  checkInAddress: String,

  checkOutLatitude: String,
  checkOutLongitude: String,
  checkOutAddress: String,
  liveImage: {
    type: String,
    // required: true,
  },
  attendance:{
    type:String,
    enum:["present","absent","leave"],
    default:"present"
  }
}, { timestamps: true });
module.exports = mongoose.model("CheckInOut", checkInOutSchema);
