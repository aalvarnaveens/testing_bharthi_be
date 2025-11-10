const e = require("express");
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    userName: {
      type: String,
      require: true,
    },
    password: {
      type: String,
      require: true,
    },
    email: {
      type: String,
      require: true,
    },
    newUser: {
      type: Boolean,
      default: true,
    },
    phoneNo: {
      type: String,
      require: true,
       unique: true,
    },
    DateofBirth: {
      type: String,
      require: true,
    },
    address: {
      type: String,
      require: true,
    },
    role: {
      type: String,
      require: true,
      
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    isBlocked: {
      type: Boolean,
      default: false,
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
    },
    image_url:{
      type: String
    },
    gender: {
      type: String,
      enum: ["male", "female"],
    },
    totalReferals: {
      type: Number,
      default: 0,
    },
    TotalPoints: {
      type: Number,
      default: 0,
    },
    totalLeaves:{
      type: Number,
      default: 5,
    },
     totalViewCount: {
      type: Number,
      default: 0,
    },
    
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);

module.exports = User;
