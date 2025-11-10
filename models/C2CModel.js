const mongoose = require("mongoose");

const C2CModelSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      validate: {
        validator: function (v) {
          // Accepts 10 digits only (Indian mobile format)
          return /^[6-9]\d{9}$/.test(v);
        },
        message: (props) => `${props.value} is not a valid phone number!`,
      },
    },

    Forum: {
      type: String,
    },
    // this phone number
    referedBy: {
      type: String,
      required: true,
    },
    latitude: {
      type: Number,
      required: true, // make true if mandatory
    },
    longitude: {
      type: Number,
      required: true, // make true if mandatory
    },
    site_photo: {
      type: String,
    },
    location: {
      type: String,
    },
    Notes: {
      type: String,
    },
    status: {
      type: String,
      enum: ["Approved", "Pending", "Rejected"],
      default: "Pending",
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
    requestedBy: {
      type: String,
    },
    deparment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
    },
    checkDeparment: {
      type: String,
    }
  },
  { timestamps: true }
);

const C2CModel = mongoose.model("C2C", C2CModelSchema);

module.exports = C2CModel;
