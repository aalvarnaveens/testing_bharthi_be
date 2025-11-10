const mongoose =require ("mongoose");

const whatsappSchema = new mongoose.Schema(
  {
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
    formattedDate:{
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

const whatsapp = mongoose.model("whatsapp", whatsappSchema);

module.exports = whatsapp;