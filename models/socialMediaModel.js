const mongoose = require("mongoose");

const socialMediaSchema = new mongoose.Schema(
  {
    socialMedia: {
      type: String,
      required: true,
      trim: true,
    },
    statusHeading: {
      type: String,
      required: true,
      trim: true,
    },
    viewCount: {
      type: Number,
      default: 0,
    },
    pendingViewCount: { type: Number, default: 0 },
    statusPostDate: {
      type: String,
      required: true,
    },
    screenshot: {
      type: String,
    },
    deparment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
    },
    checkDeparment: {
      type: String,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending"
    },
    formattedDate: {
      type: String,
    },
    requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    approvedDate: { type: Date },
    isApproved: { type: Boolean, default: false },
    isRejected: { type: Boolean, default: false },
    rejectedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    rejectedDate: { type: Date }
  },
  { timestamps: true }
);

const SocialMedia = mongoose.model("SocialMedia", socialMediaSchema);

module.exports = SocialMedia;