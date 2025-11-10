const ErrorHandler = require("../utils/ErrorHandler");
const jwt = require("jsonwebtoken");
const asyncHandler = require("../utils/asyncHandler");
const Users = require("../models/userModels");

exports.jwtVerification = (allowedRoles = []) =>
  asyncHandler(async (req, res, next) => {
    // 1. Try to get token from cookies (web)
    let token = req.cookies?.token;
          

    // 2. If not found, try Authorization header (mobile)
    if (!token && req.headers.authorization?.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }


    // // 3. If still no token, unauthorized
    // if (!token) {
    //   return next(new ErrorHandler("You are Unauthorized", 401,code:2));
    // }
    if (!token) {
  return res.status(401).json({
    success: false,
    code: 2,
    message: "You are Unauthorized"
  });
}

    

    // 4. Verify token
    jwt.verify(token, process.env.SECRET_key, async (err, decoded) => {
      // if (err) {
      //   return next(new ErrorHandler("Invalid Token", 403));
      // }
   if (err) {
        return res.status(401).json({
          success: false,
          code: 2,
          message:
            err.name === "TokenExpiredError"
              ? "Token expired"
              : "Invalid token",
        });
}

      const user = await Users.findById(decoded.userId);
      // if (!user) {
      //   return next(new ErrorHandler("User not found", 404));
      // }
      if (!user) {
  return res.status(404).json({
    success: false,
    message: "User not found",
    code:0
  });
}

    if (allowedRoles.length && !allowedRoles.includes(user.role)) {
  console.log("❌ Access denied. Role:", user.role);
  return next(new ErrorHandler("Access denied ", 403));
}
      

      req.user = user;
      next();
    });
  });




// const ErrorHandler = require("../utils/ErrorHandler");
// const jwt = require("jsonwebtoken");
// const asyncHandler = require("../utils/asyncHandler");
// const Users = require("../models/userModels");

// exports.jwtVerification = (allowedRoles = []) =>
//   asyncHandler(async (req, res, next) => {
//     let token = req.cookies?.token;

//     if (!token && req.headers.authorization?.startsWith("Bearer ")) {
//       token = req.headers.authorization.split(" ")[1];
//     }

//     if (!token) {
//       return res.status(401).json({ success: false, code: 0, message: "Unauthorized" });
//     }

//     jwt.verify(token, process.env.SECRET_key, async (err, decoded) => {
//       if (err) {
//         if (err.name === "TokenExpiredError") {
//           return res.status(403).json({ success: false, code: 2, message: "Token expired" });
//         }
//         return res.status(403).json({ success: false, code: 0, message: "Invalid token" });
//       }

//       const user = await Users.findById(decoded.userId);
//       if (!user) {
//         return res.status(404).json({ success: false, code: 0, message: "User not found" });
//       }

//       if (allowedRoles.length && !allowedRoles.includes(user.role)) {
//         return res.status(403).json({ success: false, code: 0, message: "Access denied" });
//       }

//       req.user = user;
//       next();
//     });
//   });
