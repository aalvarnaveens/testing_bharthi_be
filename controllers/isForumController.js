const asyncHandler = require("../utils/asyncHandler");
const ErrorHandler = require("../utils/ErrorHandler");
const ForumModel = require("../models/isForumModel");


exports.CreateForum = asyncHandler(async (req, res, next) => {
  const { isForum } = req.body;

  const existed = await ForumModel.findOne({ forumName: isForum });
  if (existed) return next(new ErrorHandler("Forum Already Exists", 400));

  const newForum = await ForumModel.create({ forumName: isForum });
  res.status(201).json({ success: true, newForum });
});




exports.getAllForums = asyncHandler(async (req, res) => {
  const forums = await ForumModel.find();
  res.json({ success: true, forums });
});



exports.deleteForum = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const deleted = await ForumModel.findByIdAndDelete(id);
  if (!deleted) return next(new ErrorHandler("Forum Not Found", 404));
  res.json({ success: true, message: "Forum Deleted" });
});