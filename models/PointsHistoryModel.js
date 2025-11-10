const mongoose = require("mongoose");

const pointsHistorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  reason: {
    type: String,
    required: true,
  },
  earnedPoints: {
    type: Number, // +only added points
   
  },
  usedPoints: {
    type: Number, //  -only lessed points
   
  },
  
  type: {
    type: String,
    enum: ["add", "deduct"],
    required: true,
  },
  from: {
    type: String,
     },
  date: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("PointsHistory", pointsHistorySchema);
