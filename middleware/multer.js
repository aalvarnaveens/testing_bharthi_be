// const multer = require('multer');
// const cloudinary = require('cloudinary').v2;
// const { CloudinaryStorage } = require('multer-storage-cloudinary');
// require('dotenv').config();
// // Configure Cloudinary
// cloudinary.config({
//   cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
//   api_key: process.env.CLOUDINARY_API_KEY,
//   api_secret: process.env.CLOUDINARY_API_SECRET,
//   secure: true
// });

// // Storage configuration
// const storage = new CloudinaryStorage({
//   cloudinary: cloudinary,
//   params: {
//     folder: 'bharathi',
//     allowed_formats: ['jpg', 'png', 'jpeg'],
//     transformation: [{ width: 1000, height: 1000, crop: 'limit' }]
//   }
// });

// // File filter
// const fileFilter = (req, file, cb) => {
//   if (['image/jpeg', 'image/png', 'image/jpg'].includes(file.mimetype)) {
//     cb(null, true);
//   } else {
//     cb(new Error('Invalid file type. Only JPEG, PNG, and JPG allowed'), false);
//   }
// };

// // Multer upload configuration
// const upload = multer({
//   storage: storage,
  
//   limits: { fileSize: 10 * 1024 * 1024 },
//   fileFilter: fileFilter
// }).fields([
//   { name: 'image', maxCount: 1 },
// ]);

// // Middleware handler
// module.exports = (req, res, next) => {
//   upload(req, res, (err) => {
    

//     if (err) {
//       if (err.code === 'LIMIT_UNEXPECTED_FILE') {
//         return res.status(400).json({
//           success: false,
//           message: `Unexpected field: ${err.field}. Expected 'mainImage' or 'subImages'`
//         });
//       }
//       return res.status(500).json({
//         success: false,
//         message: 'File upload failed',
//         error: err.message
//       });
//     }
//     next();
//   });
// };











// const multer = require('multer');
// const AWS = require('aws-sdk');
// require('dotenv').config();

// // AWS S3 config
// const s3 = new AWS.S3({
//   accessKeyId: process.env.AWS_ACCESS_KEY_ID,
//   secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
//   region: process.env.AWS_REGION
// });

// // Store file in memory first
// const storage = multer.memoryStorage();

// // Only allow images
// const fileFilter = (req, file, cb) => {
//   if (['image/jpeg', 'image/png', 'image/jpg'].includes(file.mimetype)) {
//     cb(null, true);
//   } else {
//     cb(new Error('Invalid file type. Only JPEG, PNG, and JPG allowed'), false);
//   }
// };

// const upload = multer({
//   storage,
//   limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
//   fileFilter
// }).single('image');

// // Middleware
// module.exports = (req, res, next) => {
//   upload(req, res, (err) => {
//     if (err) {
//       return res.status(400).json({
//         success: false,
//         message: err.message
//       });
//     }
//        console.log("📸 File received from frontend:", req.file);

//     if (!req.file) return next(); // no file uploaded

//     const fileName = `bharathi/${Date.now()}-${req.file.originalname}`;
//     const params = {
//       Bucket: process.env.AWS_S3_BUCKET_NAME,
//       Key: fileName,
//       Body: req.file.buffer,
//       ContentType: req.file.mimetype,
//       ACL: 'public-read'
//     };

//     s3.upload(params, (err, data) => {
//       if (err) {
//         console.error('S3 Upload Error:', err);
//         return res.status(500).json({
//           success: false,
//           message: 'File upload to S3 failed'
//         });
//       }

//       req.fileUrl = data.Location; // Public URL
//       next();
//     });
//   });
// };





const multer = require('multer');
const AWS = require('aws-sdk');
require('dotenv').config();

// AWS S3 config
const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION,
});

// Store file in memory first
const storage = multer.memoryStorage();

// Only allow images
const fileFilter = (req, file, cb) => {
  if (['image/jpeg', 'image/png', 'image/jpg'].includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, and JPG allowed'), false);
  }
};

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter,
}).single('image');

// Middleware
module.exports = (req, res, next) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }


    // 🔹 CASE 1: File uploaded via multipart/form-data
    if (req.file) {
      // console.log("📸 File received from frontend:", req.file);
      const fileName = `bharathi/${Date.now()}-${req.file.originalname}`;
      const params = {
        Bucket: process.env.AWS_S3_BUCKET_NAME,
        Key: fileName,
        Body: req.file.buffer,
        ContentType: req.file.mimetype,
        ACL: 'public-read',
      };

      try {
        const data = await s3.upload(params).promise();
        req.fileUrl = data.Location; // Public URL
        return next();
      } catch (err) {
        console.error("S3 Upload Error:", err);
        return res.status(500).json({
          success: false,
          message: "File upload to S3 failed",
        });
      }
    }

    // 🔹 CASE 2: Base64 image upload
    if (req.body.image && req.body.image.startsWith("data:image")) {
      try {
        const base64Data = Buffer.from(
          req.body.image.replace(/^data:image\/\w+;base64,/, ""),
          "base64"
        );

        const type = req.body.image.split(";")[0].split("/")[1]; // jpeg, png, etc.
        const fileName = `bharathi/${Date.now()}.${type}`;

        const params = {
          Bucket: process.env.AWS_S3_BUCKET_NAME,
          Key: fileName,
          Body: base64Data,
          ContentEncoding: "base64",
          ContentType: `image/${type}`,
          ACL: "public-read",
        };

        const data = await s3.upload(params).promise();
        req.fileUrl = data.Location;
        return next();
      } catch (err) {
        console.error("S3 Base64 Upload Error:", err);
        return res.status(500).json({
          success: false,
          message: "Base64 upload to S3 failed",
        });
      }
    }

    // No file provided
    return next();
  });
};
