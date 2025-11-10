const e = require("express");
const mongoose = require("mongoose");

const posterImageSchema = new mongoose.Schema(
  {
    
    image_url:{
      type: String
    },
  ImageName:{
    type: String
  }
      
  },
  {
    timestamps: true,
  }
);

const posterImage = mongoose.model("posterImage", posterImageSchema);

module.exports = posterImage;
