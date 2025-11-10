// controllers/posterImageController.js
const asyncHandler = require("../utils/asyncHandler");
const Image = require("../models/posterImageModel");



exports.CreaterPosterImage = asyncHandler(async (req, res) => {
  const image_url = req.fileUrl || null;
  const { ImageName } = req.body;

  if (!image_url) {
    return res.status(400).json({ success: false, message: "Image not uploaded" });
  }

  if (!ImageName) {
    return res.status(400).json({ success: false, message: "ImageName is required" });
  }

  // ✅ Save both fields in MongoDB
  const newPoster = await Image.create({
    image_url,
    ImageName,
  });

  res.json({
    success: true,
    message: "Image Created Successfully",
    data: newPoster,
  });
});





exports.getAllPosterImages = asyncHandler(async (req, res) => {
  const { query } = req.query; // ?query=y
  let filter = {};

  if (query && query.trim() !== "") {
    filter = { ImageName: { $regex: query, $options: "i" } };
  }

  const images = await Image.find(filter).sort({ createdAt: -1 });

  res.json({
    success: true,
    count: images.length,
    data: images,
  });
});




exports.getPosterImageById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const image = await Image.findById(id);

  if (!image) {
    return res.status(404).json({ success: false, message: "Image not found" });
  }

  res.json({
    success: true,
    data: image,
  });
});


exports.deletePosterImageById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const image = await Image.findById(id);

  if (!image) {
    return res.status(404).json({ success: false, message: "Image not found" });
  }

  // Delete file from S3
  const imageUrl = image.image_url;
  const key = imageUrl.split(".amazonaws.com/")[1]; // extract S3 key

  const params = {
    Bucket: process.env.AWS_S3_BUCKET_NAME,
    Key: key,
  };

  try {
    await s3.deleteObject(params).promise();
    console.log("✅ Image deleted from S3:", key);
  } catch (err) {
    console.error("❌ S3 delete error:", err);
  }

  await Image.findByIdAndDelete(id);

  res.json({
    success: true,
    message: "Image deleted successfully",
  });
});
