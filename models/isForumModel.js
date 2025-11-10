// models/forumModel.js
const mongoose = require("mongoose");

const ForumSchema = new mongoose.Schema(
  {
    forumName: {
      type: String,
      required: true,
      unique: true,
    },
  },
  { timestamps: true }
);

const ForumModel = mongoose.model("Forum", ForumSchema);

module.exports = ForumModel;
