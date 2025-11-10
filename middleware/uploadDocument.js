
const multer = require("multer");
const AWS = require("aws-sdk");
require("dotenv").config();

// // Configure AWS SDK
// const s3 = new AWS.S3({
//   accessKeyId: process.env.AWS_ACCESS_KEY_ID, // Use your access key
//   secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY, // Use your secret key
//   region: process.env.AWS_REGION // Example: "ap-south-1"
// });

// // Multer storage in memory
// const storage = multer.memoryStorage();
// const upload = multer({ storage });

// // Upload to S3
// const uploadToS3 = (req, res, next) => {
//   if (!req.file) return next();

//   const fileName = `leave-documents/${Date.now()}-${req.file.originalname}`;

//   const params = {
//     Bucket: process.env.AWS_S3_BUCKET_NAME, // Your bucket name
//     Key: fileName,
//     Body: req.file.buffer,
//     ContentType: req.file.mimetype,
//     ACL: "public-read" // so you can view it in browser
//   };

//   s3.upload(params, (err, data) => {
//     if (err) {
//       console.error("S3 Upload Error:", err);
//       return res.status(500).json({
//         success: false,
//         message: "File upload to S3 failed"
//       });
//     }

//     // Store the file URL for saving to DB
//     req.fileUrl = data.Location;
//     next();
//   });
// };

// module.exports = { upload: upload.single("document"), uploadToS3 };

// const multer = require("multer");
// const AWS = require("aws-sdk");
// require("dotenv").config();

// Configure AWS SDK



// pra
// const s3 = new AWS.S3({
//   accessKeyId: process.env.AWS_ACCESS_KEY_ID,
//   secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
//   region: process.env.AWS_REGION
// });

// // Multer in-memory storage
// const storage = multer.memoryStorage();
// const upload = multer({ storage });

// /**
//  * Combined middleware for multer + S3 upload
//  */
// const uploadToS3 = (fieldName) => {
//   return (req, res, next) => {
//     const singleUpload = upload.single(fieldName);

//     singleUpload(req, res, (err) => {
//       if (err) return res.status(400).json({ success: false, message: "Multer error", error: err });

//       if (!req.file) return next();

//       const fileName = `leave-documents/${Date.now()}-${req.file.originalname}`;

//       const params = {
//         Bucket: process.env.AWS_S3_BUCKET_NAME,
//         Key: fileName,
//         Body: req.file.buffer,
//         ContentType: req.file.mimetype,
//         ACL: "public-read"
//       };

//       s3.upload(params, (err, data) => {
//         if (err) {
//           console.error("S3 Upload Error:", err);
//           return res.status(500).json({ success: false, message: "File upload to S3 failed" });
//         }

//         // Attach uploaded file URL to request
//         req.fileUrl = data.Location;
//         next();
//       });
//     });
//   };
// };

// module.exports = uploadToS3;





// Multer + S3 Upload Middleware without base 64


// const s3 = new AWS.S3({
//   accessKeyId: process.env.AWS_ACCESS_KEY_ID,
//   secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
//   region: process.env.AWS_REGION,
// });

// // Multer in-memory storage
// const storage = multer.memoryStorage();
// const upload = multer({ storage });

// /**
//  * Multer + S3 upload middleware
//  */
// const uploadToS3 = (fieldName) => {
//   return (req, res, next) => {
//     const singleUpload = upload.single(fieldName); // 👈 upload defined here

//     singleUpload(req, res, (err) => {
//       if (err) {
//         return res.status(400).json({
//           success: false,
//           message: "Multer error",
//           error: err,
//         });
//       }

//       if (!req.file) return next();

//       // Dynamic folder name
//       let folder = "uploads";
//       if (fieldName === "document") folder = "leave-documents";
//       if (fieldName === "site_photo") folder = "site-photos";

//       const fileName = `${folder}/${Date.now()}-${req.file.originalname}`;

//       const params = {
//         Bucket: process.env.AWS_S3_BUCKET_NAME,
//         Key: fileName,
//         Body: req.file.buffer,
//         ContentType: req.file.mimetype,
//         ACL: "public-read",
//       };

//       s3.upload(params, (err, data) => {
//         if (err) {
//           console.error("S3 Upload Error:", err);
//           return res.status(500).json({
//             success: false,
//             message: "File upload to S3 failed",
//           });
//         }

//         // Attach URL dynamically
//         if (fieldName === "document") {
//           req.documentUrl = data.Location;
//         } else if (fieldName === "site_photo") {
//           req.sitePhotoUrl = data.Location;
//         }

//         next();
//       });
//     });
//   };
// };

// module.exports = uploadToS3;



// const s3 = new AWS.S3({
//   accessKeyId: process.env.AWS_ACCESS_KEY_ID,
//   secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
//   region: process.env.AWS_REGION,
// });

// const storage = multer.memoryStorage();
// const upload = multer({ storage });

// const uploadToS3 = (fieldName) => {
//   return (req, res, next) => {
//     // 🟢 Base64 handling for site_photo
//     if (fieldName === "site_photo" && req.body.site_photo) {
//       try {
//         console.log("Base64 received:", req.body.site_photo?.slice(0, 30));

//         const base64Data = Buffer.from(
//           req.body.site_photo.replace(/^data:image\/\w+;base64,/, ""),
//           "base64"
//         );
//         const type = req.body.site_photo.split(";")[0].split("/")[1];
//         const fileName = `site-photos/${Date.now()}.${type}`;

//         const params = {
//           Bucket: process.env.AWS_S3_BUCKET_NAME,
//           Key: fileName,
//           Body: base64Data,
//           ContentEncoding: "base64",
//           ContentType: `image/${type}`,
//           ACL: "public-read",
//         };

// s3.upload(params, (err, data) => {
//   if (err) {
//     console.error("S3 Upload Error:", err);
//     return res.status(500).json({ success: false, message: "File upload failed" });
//   }
//   console.log("S3 uploaded URL:", data.Location);
//   req.sitePhotoUrl = data.Location; 
//   console.log("req.sitePhotoUrl set ✅"); // <--- check
//   next();
// });


//       } catch (err) {
//         console.error("Base64 processing error:", err);
//         return res.status(400).json({ success: false, message: "Invalid base64 data" });
//       }
//     } else {
//       // 🟡 Normal multer upload for other fields
//       const singleUpload = upload.single(fieldName);
//       singleUpload(req, res, (err) => {
//         if (err) return res.status(400).json({ success: false, message: "Multer error", error: err });
//         if (!req.file) return next();

//         const folder = fieldName === "document" ? "leave-documents" : "uploads";
//         const fileName = `${folder}/${Date.now()}-${req.file.originalname}`;

//         const params = {
//           Bucket: process.env.AWS_S3_BUCKET_NAME,
//           Key: fileName,
//           Body: req.file.buffer,
//           ContentType: req.file.mimetype,
//           ACL: "public-read",
//         };

//         s3.upload(params, (err, data) => {
//           if (err) return res.status(500).json({ success: false, message: "File upload failed" });
//           if (fieldName === "document") req.documentUrl = data.Location;
//           next();
//         });
//       });
//     }
//   };
// };

// module.exports = uploadToS3;






// S3 config
const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION,
});

// Multer memory storage
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Helper to upload Base64 image to S3
const uploadBase64ToS3 = (base64, folder = "site-photos") => {
  return new Promise((resolve, reject) => {
    try {
      const buffer = Buffer.from(base64.replace(/^data:image\/\w+;base64,/, ""), "base64");
      const type = base64.split(";")[0].split("/")[1];
      const fileName = `${folder}/${Date.now()}.${type}`;

      const params = {
        Bucket: process.env.AWS_S3_BUCKET_NAME,
        Key: fileName,
        Body: buffer,
        ContentEncoding: "base64",
        ContentType: `image/${type}`,
        ACL: "public-read",
      };

      s3.upload(params, (err, data) => {
        if (err) return reject(err);
        resolve(data.Location);
      });
    } catch (err) {
      reject(err);
    }
  });
};

// Middleware
const uploadToS3 = (fieldName) => {
  return async (req, res, next) => {
    // console.log("🚀 Middleware triggered for field:", fieldName);
    // console.log("Body keys:", Object.keys(req.body));

    try {
      // ---- Base64 Handling ----
      if (fieldName === "site_photo" && req.body.site_photo) {
        // console.log("Detected Base64 site_photo");
        const url = await uploadBase64ToS3(req.body.site_photo, "site-photos");
        req.sitePhotoUrl = url;
        // console.log("✅ req.sitePhotoUrl set:", url);
        return next();
      }

      // ---- Normal file upload handling ----
      const singleUpload = upload.single(fieldName);
      singleUpload(req, res, async (err) => {
        if (err) {
          console.error("Multer error:", err);
          return res.status(400).json({ success: false, message: "Multer error", error: err });
        }

        if (!req.file) {
          // console.log("No file uploaded for field:", fieldName);
          return next();
        }

        // const folder = fieldName === "document" ? "leave-documents" : "uploads";
         let folder;
        if (fieldName === "document") folder = "leave-documents";
        else if (fieldName === "screenshot") folder = "screenshots"; // ✅ NEW for Social Media screenshots
         else if (fieldName === "posterImage") folder = "poster-images";
        else folder = "uploads";
        const fileName = `${folder}/${Date.now()}-${req.file.originalname}`;

        try {
          const params = {
            Bucket: process.env.AWS_S3_BUCKET_NAME,
            Key: fileName,
            Body: req.file.buffer,
            ContentType: req.file.mimetype,
            ACL: "public-read",
          };

          const data = await new Promise((resolve, reject) => {
            s3.upload(params, (err, data) => {
              if (err) return reject(err);
              resolve(data);
            });
          });

          console.log(`✅ ${fieldName} uploaded to S3:`, data.Location);

          if (fieldName === "document") req.documentUrl = data.Location;
          if (fieldName === "site_photo") req.sitePhotoUrl = data.Location;
          if (fieldName === "screenshot") req.screenshotUrl = data.Location;
          if (fieldName === "posterImage") req.fileUrl = data.Location;

          next();
        } catch (s3Err) {
          console.error("S3 upload error:", s3Err);
          return res.status(500).json({ success: false, message: "File upload failed" });
        }
      });
    } catch (error) {
      console.error("Upload middleware error:", error);
      return res.status(500).json({ success: false, message: "File upload failed" });
    }
  };
};

module.exports = uploadToS3;