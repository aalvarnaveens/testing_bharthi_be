const asyncHandler = require("../utils/asyncHandler");
const ErrorHandler = require("../utils/ErrorHandler");
const User = require("../models/userModels");
const bcrypt = require("bcrypt");
const createJwt = require("../utils/jwt");
const mongoose = require("mongoose");
const { getWeekRange } = require("../utils/getWeekRange");
const Attendance = require("../models/attendanceModel");
const CheckInOut = require("../models/checkIncheckOutModel");
const formatDate = require("../utils/formatDate");
const CaseReferal = require("../models/caseReferralModel");
const toggleBlockSchema = require("../validators/userBlockJoi");
const Department = require("../models/departmentModel");
const Role = require("../models/roleModel");
const isForum = require("../models/isForumModel");
const jwt = require("jsonwebtoken");
// const formatDuration = require("../utils/formatDuration");


// otp


// JWT generate function
const generateToken = (role = "user") => {
  return jwt.sign({ role }, process.env.JWT_SECRET || "secret123", { expiresIn: "7d" });
};

// Send OTP
exports.sendOtpController = async (req, res) => {
  try {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // 🔹 Store OTP in session
    req.session.otp = otp;
    req.session.otpExpiry = Date.now() + 5 * 60 * 1000; // 5 mins

    res.json({ success: true, message: "OTP generated successfully", otp });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Verify OTP
exports.verifyOtpController = async (req, res) => {
  try {
    const { otp } = req.body;
    if (!otp) return res.status(400).json({ message: "OTP required" });

    if (!req.session.otp || req.session.otp !== otp || req.session.otpExpiry < Date.now()) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    // Clear OTP from session
    req.session.otp = null;
    req.session.otpExpiry = null;

    const token = generateToken("user"); // or dynamic role
    res.json({ success: true, token });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// otp
// --------------------------
// change password for new users


// exports.changePasswordFirstLogin = asyncHandler(async (req, res, next) => {
//   const {  newPassword, confirmPassword } = req.body;

//   // ✅ 1. Required fields check
//   if (  !newPassword || !confirmPassword) {
//     return next(new ErrorHandler("Please fill all fields", 400));
//   }

//   // ✅ 2. Confirm password check
//   if (newPassword !== confirmPassword) {
//     return next(new ErrorHandler("Passwords do not match", 400));
//   }

//   // ✅ 3. User exists check
//    const userId = req.user.id;
//   const user = await User.findById(userId);
//   if (!user) {
//     return next(new ErrorHandler("User not found", 404));
//   }

//  if (!user) {
//     return next(new ErrorHandler("User not found", 404));
//   }
//   // ✅ 5. Hash new password
//   const hashedPassword = await bcrypt.hash(newPassword, 10);
//   user.password = hashedPassword;

//   // ✅ 6. Mark user as not new anymore
//   user.newUser = false;
//   await user.save();


// });

exports.changePasswordFirstLogin = asyncHandler(async (req, res, next) => {
  const { newPassword, confirmPassword } = req.body;

  // 1️⃣ Required fields check
  if (!newPassword || !confirmPassword) {
    return next(new ErrorHandler("Please fill all fields", 400));
  }

  // 2️⃣ Confirm password check
  if (newPassword !== confirmPassword) {
    return next(new ErrorHandler("Passwords do not match", 400));
  }

  // 3️⃣ User exists check
  const userId = req.user.id;
  const user = await User.findById(userId);
  if (!user) {
    return next(new ErrorHandler("User not found", 404));
  }

  // 4️⃣ Hash new password
  const hashedPassword = await bcrypt.hash(newPassword, 10);
  user.password = hashedPassword;

  // 5️⃣ Mark user as not new anymore
  user.newUser = false;

  // 6️⃣ Save user and check for errors
  try {
    await user.save();
  } catch (err) {
    return next(new ErrorHandler("Failed to update password", 500));
  }

  // 7️⃣ Success response
  return res.status(200).json({
    success: true,
    "data": {
    "message": "Password updated successfully!"
  }
  });
});




// change password for new users
// ----------------------------------------

// -----------------------------------
// refresh token
exports.refreshToken = asyncHandler(async (req, res, next) => {
  const refreshToken = req.cookies?.refreshToken || req.body.refreshToken;

  if (!refreshToken) {
    return res.status(401).json({
      success: false,
      code: 2,
      message: "Refresh token missing"
    });
  }

  jwt.verify(refreshToken, process.env.REFRESH_SECRET_KEY, async (err, decoded) => {
    if (err) {
      return res.status(403).json({
        success: false,
        code: 0,
        message: "Invalid or expired refresh token"
      });
    }

    const user = await User.findById(decoded.userId).select("-password");
    if (!user) {
      return res.status(404).json({
        success: false,
        code: 0,
        message: "User not found"
      });
    }

    // Generate new access token
    const newAccessToken = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.SECRET_key,
      { expiresIn: "2d" }
    );

    res.cookie("token", newAccessToken, {
      path: "/",
      httpOnly: true,
      expires: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      sameSite: "none",
      secure: true,
    });

    return res.status(200).json({
      success: true,
      code: 1,
      message: "Token refreshed successfully",
      accessToken: newAccessToken,
      user
    });
  });
});



// ---------------------------
// skip 

exports.skip = async (req, res) => {
  try {
    const userId = req.user.id;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    // ✅ Check user first
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    //   if (user.newUser === false) {
    //   return res.status(200).json({
    //     success: true,
    //     message: "Already marked as false",
    //     user
    //   });
    // }

    // ✅ Update only if newUser is true
    user.newUser = false;
    await user.save();

    res.status(200).json({
      success: true,
      message: "User skipped successfully",
      user
    });

  } catch (err) {
    console.error("Skip function error:", err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};



exports.CreaterUser = asyncHandler(async (req, res, next) => {

  const {
    userName,
    password,
    email,
    phoneNo,
    role,
    departmentId,
    gender,
    DateofBirth,
    address,
  } = req.body;


  const image_url = req.fileUrl || null;

  const exitUser = await User.findOne({
    email: email,
  });
  const exitphone = await User.findOne({
    phoneNo: phoneNo,
  });
  if (exitphone) {
    return next(new ErrorHandler("User Already Existed", 401));
  }
  if (exitUser) {
    return next(new ErrorHandler("User Already Existed", 401));
  }

  const hashPassWord = await bcrypt.hash(password, 10);

  const newUser = await User.create({
    userName,
    password: hashPassWord,
    email,
    phoneNo,
    role,
    departmentId,
    gender,
    DateofBirth,
    address,
    image_url,
  });
  res.json({
    success: true,
    message: "User Created Successfully",
  });
});

// Login User

exports.LoginUser = asyncHandler(async (req, res, next) => {
  const { emailOrPhone, password } = req.body;

  if (!emailOrPhone || !password) {
    return next(new ErrorHandler("Please enter all fields", 400));
  }

  const user = await User.findOne({
    $or: [{ email: emailOrPhone }, { phoneNo: emailOrPhone }],
  });

  if (!user) {
    return res.status(404).json({
      success: false,
      code: 0,
      message: "User not found"
    });
  }

  if (user.isDeleted === true) {
    return next(new ErrorHandler("Your account has been deactivated. Please contact admin.", 403));
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return next(new ErrorHandler("Invalid credentials", 401));
  }
  // ✅ Check if it's first time login
  // if (user.newUser) {
  //   return res.status(200).json({
  //     success: true,
  //     code: 2,  // ✅ special code for frontend to show "Change Password" popup
  //     message: "First login. Please change your password",
  //     userId: user._id,
  //   });
  // }
  createJwt(res, user);
});



exports.UpdateUser = asyncHandler(async (req, res, next) => {
  const {
    userName,
    email,
    phoneNo,
    role,
    departmentId,
    gender,
    DateofBirth,
    address,
  } = req.body;
  const user = await User.findById(req.user.id);
  user.userName = userName;
  user.email = email;
  user.phoneNo = phoneNo;
  user.role = role;
  user.departmentId = departmentId;
  user.gender = gender;
  user.DateofBirth = DateofBirth;
  user.address = address;
  await user.save();
  res.status(201).json({
    success: true,
    user,
  });
});

// update user profile for mobile

exports.updateUserProfile = asyncHandler(async (req, res, next) => {
  try {
    const { id } = req.params;
    const { userName, email } = req.body;
    const image_url = req.fileUrl || null;

    // ✅ Allowed fields
    const allowedUpdates = ["userName", "email", "image_url"];
    // 🔹 Remove 'image' from body (it's only used for upload, not DB)
    if (req.body.image) {
      delete req.body.image;
    }
    // ✅ Check if body contains only allowed fields
    const requestedFields = Object.keys(req.body);
    const invalidFields = requestedFields.filter(
      (field) => !allowedUpdates.includes(field)
    );

    if (invalidFields.length > 0) {
      return next(
        new ErrorHandler(
          `You are not allowed to update these fields: ${invalidFields.join(
            ", "
          )}. Contact admin.`,
          403
        )
      );
    }

    // ✅ Check email already exists (if updating email)
    if (email) {
      const existingUser = await User.findOne({ email, _id: { $ne: id } });
      if (existingUser) {
        return next(new ErrorHandler("Email already in use", 400));
      }
    }

    // ✅ Prepare update object
    const updateData = {};
    if (userName) updateData.userName = userName;
    if (email) updateData.email = email;
    if (image_url) updateData.image_url = image_url;

    // ✅ Update user
    const updatedUser = await User.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!updatedUser) {
      return next(new ErrorHandler("User not found", 404));
    }

    res.json({
      success: true,
      message: "Profile updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    console.error("Error updating user profile:", error);
    return next(new ErrorHandler("Something went wrong", 500));
  }
});

// user password changes only admin can change
exports.forgetPassword = asyncHandler(async (req, res, next) => {
  try {
    const { id } = req.params; // user id from params
    const { password } = req.body; // new password from body

    if (!password) {
      return next(new ErrorHandler("Password is required", 400));
    }

    // ✅ hash the new password
    const hashPassWord = await bcrypt.hash(password, 10);

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { password: hashPassWord },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return next(new ErrorHandler("User not found", 404));
    }

    res.json({
      success: true,
      message: "Password updated successfully",
    });
  } catch (error) {
    next(error);
  }
});



exports.Myprofile = asyncHandler(async (req, res, next) => {
  let user = await User.findById(req.user._id).select("-password");

  if (!user) {
    return res.status(404).json({
      success: false,
      code: 0, 
      message: "User not founds",
    });
  }

  let departmentName = null;

  // Department fetch
  if (user.departmentId) {
    const dep = await Department.findById(user.departmentId);


    if (dep) {
      // check all possible key names

      // departmentName = dep.depName || dep.DepartmentName || dep.name || null;

      departmentName = dep.DepartmentName || null;

    }
  }
  user = user.toObject();
  user.departmentName = departmentName;

  res.status(200).json({
    success: true,
    code: 1, 
    user,

  });
});


exports.deleteUserById = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid user ID",
    });
  }

  const user = await User.findById(id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found",
    });
  }

  // ✅ Only soft delete
  user.isDeleted = true;
  await user.save(); // ← saves update only

  res.json({
    success: true,
    message: "User marked as deleted successfully",
    data: user,
  });
});

// ✅ Toggle Block / Unblock User
// exports.activeInactive = asyncHandler(async (req, res, next) => {
//   try {
//     const { id } = req.params;
//     const { isBlocked } = req.body; 

//     if (!mongoose.Types.ObjectId.isValid(id)) {
//       return res.status(400).json({ 
//         success: false, 
//         message: "Invalid user ID" 
//       });
//     }

//     const user = await User.findByIdAndUpdate(
//       id,
//       { isBlocked: !!isBlocked },
//       { new: true }
//     );

//     if (!user) {
//       return res.status(404).json({ 
//         success: false, 
//         message: "User not found" 
//       });
//     }

//     res.status(200).json({
//       success: true,
//       message: `User ${isBlocked ? "Blocked" : "Unblocked"} successfully`,
//       data: user
//     });

//   } catch (error) {
//     console.error("Error toggling block:", error);
//     res.status(500).json({ 
//       success: false, 
//       message: "Failed to toggle block", 
//       error: error.message 
//     });
//   }
// });


// exports.activeInactive = asyncHandler(async (req, res) => {
//   const { error } = toggleBlockValidation.validate(req.body);
//   if (error) {
//     return res.status(400).json({ 
//       success: false, 
//       message: "Validation failed", 
//       details: error.details.map(d => d.message) 
//     });
//   }

//   const { id } = req.params;
//   const { isBlocked } = req.body;

//   const user = await User.findByIdAndUpdate(
//     id,
//     { isBlocked },
//     { new: true }
//   );

//   if (!user) {
//     return res.status(404).json({ success: false, message: "User not found" });
//   }

//   res.json({
//     success: true,
//     message: `User ${isBlocked ? "Blocked" : "Unblocked"} successfully`,
//     data: user
//   });
// });

exports.activeInactive = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  // Validate (optional)
  const { error } = toggleBlockSchema.validate(req.body);
  if (error) return res.status(400).json({ success: false, message: error.details[0].message });

  if (!mongoose.Types.ObjectId.isValid(id))
    return res.status(400).json({ success: false, message: "Invalid user ID" });

  const user = await User.findById(id);
  if (!user) return res.status(404).json({ success: false, message: "User not found" });

  // Toggle isBlocked
  user.isBlocked = !user.isBlocked;
  await user.save();

  res.json({
    success: true,
    message: user.isBlocked ? "User blocked (Inactive)" : "User unblocked (Active)",
    data: user
  });
});

// to get the all users and role ,department ,phone number, name.

// exports.getUsers = asyncHandler(async (req, res, next) => {
//   const { search, role, DepartmentName, page = 1, limit = 10 } = req.query;

//   const matchStage = {};

//   if (search) {
//     matchStage.$or = [
//       { userName: { $regex: search.trim(), $options: "i" } },
//       { phoneNo: { $regex: search.trim(), $options: "i" } },
//     ];
//   }

//   if (role) matchStage.role = role;

//   const skip = (parseInt(page) - 1) * parseInt(limit);

//   const pipeline = [
//     { $match: matchStage },

//     {
//       $lookup: {
//         from: "departments",
//         localField: "departmentId",
//         foreignField: "_id",
//         as: "department",
//       },
//     },

//     {
//       $unwind: {
//         path: "$department",
//         preserveNullAndEmptyArrays: true,
//       },
//     },

//     ...(DepartmentName
//       ? [
//           {
//             $match: {
//               "department.DepartmentName": {
//                 $regex: DepartmentName.trim(),
//                 $options: "i",
//               },
//             },
//           },
//         ]
//       : []),

//     {
//       $project: {
//         password: 0,
//       },
//     },
//   ];

//   // 📋 DB total users (no filter)
//   const totalUsersInDB = await User.countDocuments();

//   // 📋 filtered count (with filters)
//   const filteredCountResult = await User.aggregate([...pipeline, { $count: "count" }]);
//   const filteredCount = filteredCountResult[0]?.count || 0;

//   // 📋 paginated users
//   const users = await User.aggregate([
//     ...pipeline,
//     { $skip: skip },
//     { $limit: parseInt(limit) },
//   ]);

//   const totalPages = Math.ceil(filteredCount / limit);

//   res.json({
//     success: true,
//     page: parseInt(page),
//     limit: parseInt(limit),
//     totalUsersInDB,   // All users in DB
//     filteredCount,    // Users after filter
//     totalPages,
//     data: users,
//   });
// });

exports.getUsers = asyncHandler(async (req, res, next) => {
  const {
    search,
    role,
    userName,
    phoneNo,
    DepartmentName,
    departmentName,
    page = 1,
    limit = 10,
  } = req.query;

  const depName = DepartmentName || departmentName;

  const matchStage = {};

  // 🔷 userName / phoneNo search (from `search` or direct)
  if (search) {
    matchStage.$or = [
      { userName: { $regex: search.trim(), $options: "i" } },
      { phoneNo: { $regex: search.trim(), $options: "i" } },
    ];
  }

  if (userName) {
    matchStage.userName = { $regex: userName.trim(), $options: "i" };
  }

  if (phoneNo) {
    matchStage.phoneNo = { $regex: phoneNo.trim(), $options: "i" };
  }

  if (role) {
    matchStage.role = role;
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const pipeline = [
    { $match: matchStage },

    {
      $lookup: {
        from: "departments",
        localField: "departmentId",
        foreignField: "_id",
        as: "department",
      },
    },

    {
      $unwind: {
        path: "$department",
        preserveNullAndEmptyArrays: true,
      },
    },

    ...(depName
      ? [
        {
          $match: {
            "department.DepartmentName": {
              $regex: depName.trim(),
              $options: "i",
            },
          },
        },
      ]
      : []),

    {
      $project: {
        password: 0,
      },
    },
    {
      $sort: { createdAt: -1 } // -1 = descending, 1 = ascending
    }
  ];

  // 📋 total DB users (without filters)
  const totalUsersInDB = await User.countDocuments();

  // 📋 total filtered count
  const filteredCountResult = await User.aggregate([
    ...pipeline,
    { $count: "count" },
  ]);
  const filteredCount = filteredCountResult[0]?.count || 0;

  const totalPages = Math.ceil(filteredCount / limit);

  // 🚨 no users found after filters
  if (filteredCount === 0) {
    return res.json({
      success: false,
      message: "No users found for the given filters.",
      page: parseInt(page),
      limit: parseInt(limit),
      totalUsersInDB,
      filteredCount: 0,
      totalPages: 0,
      data: [],
    });
  }

  // 📋 get paginated users
  const users = await User.aggregate([
    ...pipeline,
    { $skip: skip },
    { $limit: parseInt(limit) },
  ]);

  // ✅ success response
  res.json({
    success: true,
    page: parseInt(page),
    limit: parseInt(limit),
    totalUsersInDB,
    filteredCount,
    totalPages,
    data: users,
  });
});

// userLogout

exports.Userlogout = asyncHandler((req, res) => {
  res.clearCookie("token").json({
    success: true,
    message: "logout successfully",
  });
});

// exports.updateUserById = asyncHandler(async (req, res, next) => {
//   const { id } = req.params;

//   console.log("🔷 Incoming Request Params ID:", id);
//   console.log("🔷 Incoming Body:", req.body);
//   console.log("🔷 Incoming Files:", req.files);

//   // find the user
//   const user = await User.findById(id);
//   if (!user) {
//     console.log("❌ User not found");
//     return next(new ErrorHandler("User not found", 404));
//   }

//   const {
//     userName,
//     password,
//     email,
//     phoneNo,
//     role,
//     departmentId,
//     gender,
//     DateofBirth,
//     address,
//   } = req.body;

//   const image_url = req.files?.image?.[0]?.path;

//   console.log("🔷 Existing user before update:", user);

//  if (email && email !== user.email) {
//   user.email = email;
//   console.log("✅ Updated email:", email);
// }

// if (phoneNo && phoneNo !== user.phoneNo) {
//   user.phoneNo = phoneNo;
//   console.log("✅ Updated phoneNo:", phoneNo);
// }

//   if (password) {
//     user.password = await bcrypt.hash(password, 10);
//     console.log("✅ Password updated");
//   }

//   if (typeof userName !== "undefined") {
//     user.userName = userName;
//     console.log("✅ Updated userName:", userName);
//   }

//   if (typeof role !== "undefined") {
//     user.role = role;
//     console.log("✅ Updated role:", role);
//   }

//   if (typeof departmentId !== "undefined") {
//     user.departmentId = departmentId;
//     console.log("✅ Updated departmentId:", departmentId);
//   }

//   if (typeof gender !== "undefined") {
//     user.gender = gender;
//     console.log("✅ Updated gender:", gender);
//   }

//   if (typeof DateofBirth !== "undefined") {
//     user.DateofBirth = DateofBirth;
//     console.log("✅ Updated DateofBirth:", DateofBirth);
//   }

//   if (typeof address !== "undefined") {
//     user.address = address;
//     console.log("✅ Updated address:", address);
//   }

//   if (image_url) {
//     user.image_url = image_url;
//     console.log("✅ Updated image_url:", image_url);
//   }

//   await user.save();

//   console.log("🎉 Final updated user:", user);

//   res.json({
//     success: true,
//     message: "User updated successfully",
//     data: user,
//   });
// });

// exports.updateUserById = asyncHandler(async (req, res, next) => {
//   const { id } = req.params;

//   console.log("🔷 Incoming Request Params ID:", id);
//   console.log("🔷 Incoming Body:", req.body);
//   console.log("🔷 Incoming Files:", req.files);

//   // find the user
//   const user = await User.findById(id);
//   if (!user) {
//     console.log("❌ User not found");
//     return next(new ErrorHandler("User not found", 404));
//   }

//   const {
//     userName,
//     password,
//     email,
//     phoneNo,
//     role,
//     departmentId,
//     gender,
//     DateofBirth,
//     address,
//   } = req.body;

//   const image_url = req.files?.image?.[0]?.path;

//   console.log("🔷 Existing user before update:", user);

//   // check if requester is admin
//   const isAdmin = req.user?.role === 'admin';

//   if (isAdmin) {
//     // 🔷 Admin can update all fields
//     if (email && email !== user.email) {
//       user.email = email;
//       console.log("✅ Updated email:", email);
//     }

//     if (phoneNo && phoneNo !== user.phoneNo) {
//       user.phoneNo = phoneNo;
//       console.log("✅ Updated phoneNo:", phoneNo);
//     }

//     if (password) {
//       user.password = await bcrypt.hash(password, 10);
//       console.log("✅ Password updated");
//     }

//     if (typeof userName !== "undefined") {
//       user.userName = userName;
//       console.log("✅ Updated userName:", userName);
//     }

//     if (typeof role !== "undefined") {
//       user.role = role;
//       console.log("✅ Updated role:", role);
//     }

//     if (typeof departmentId !== "undefined") {
//       user.departmentId = departmentId;
//       console.log("✅ Updated departmentId:", departmentId);
//     }

//     if (typeof gender !== "undefined") {
//       user.gender = gender;
//       console.log("✅ Updated gender:", gender);
//     }

//     if (typeof DateofBirth !== "undefined") {
//       user.DateofBirth = DateofBirth;
//       console.log("✅ Updated DateofBirth:", DateofBirth);
//     }

//     if (typeof address !== "undefined") {
//       user.address = address;
//       console.log("✅ Updated address:", address);
//     }

//     if (image_url) {
//       user.image_url = image_url;
//       console.log("✅ Updated image_url:", image_url);
//     }
//   } else {
//     // 🔷 Not admin → maybe only allow certain fields
//     if (typeof userName !== "undefined") {
//       user.userName = userName;
//       console.log("✅ Updated userName:", userName);
//     }

//     if (typeof address !== "undefined") {
//       user.address = address;
//       console.log("✅ Updated address:", address);
//     }

//     if (image_url) {
//       user.image_url = image_url;
//       console.log("✅ Updated image_url:", image_url);
//     }
//   }

//   await user.save();

//   console.log("🎉 Final updated user:", user);

//   res.json({
//     success: true,
//     message: "User updated successfully",
//     data: user,
//   });
// }); 

// exports.getUserById = asyncHandler(async (req, res) => {
//   const { id } = req.params;

//   const user = await User.findById(id)
//     .select("-password") 
//     .populate("departmentId"); 

//   if (!user) {
//     return res.status(404).json({
//       success: false,
//       message: "User not found",
//     });
//   }

//   res.json({
//     success: true,
//     message: "User fetched successfully",
//     data: user,
//   });
// });





// exports.getUserById = asyncHandler(async (req, res) => {
//   const { id } = req.params;
//   const objectId = new mongoose.Types.ObjectId(id);

//   // 👉 Fetch user details
//   const user = await User.findById(id)
//     .select("-password")
//     .populate("departmentId");

//   if (!user) {
//     return res.status(404).json({
//       success: false,
//       message: "User not found",
//     });
//   }

//   // 👉 Weekly Attendance
//   const dates = getWeekRange(); // Sunday to Saturday
//   const start = new Date(dates[0]);
//   const end = new Date(dates[6]);
//   end.setHours(23, 59, 59, 999);

//   const records = await Attendance.find({
//     employeeId: objectId,
//     date: { $gte: start, $lte: end },
//   });

//   const attendanceMap = {};
//   records.forEach((record) => {
//     const key = formatDate(record.date);
//     attendanceMap[key] = record.status;
//   });

//   const today = new Date();
//   today.setHours(0, 0, 0, 0);

//   const weeklyReport = dates.map((dateObj) => {
//     const dateStr = formatDate(dateObj);
//     let status = attendanceMap[dateStr];
//     if (!status) {
//       status = dateObj > today ? "Upcoming" : "Absent";
//     }
//     return { date: dateStr, status };
//   });

//   // 👉 Monthly Attendance
//   const currentMonth = today.getMonth();
//   const currentYear = today.getFullYear();
//   const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
//   const lastDayOfMonth = new Date(currentYear, currentMonth + 1, 0);

//   const monthlyRecords = await Attendance.find({
//     employeeId: objectId,
//     date: { $gte: firstDayOfMonth, $lte: lastDayOfMonth },
//   });

//   const monthlyMap = {};
//   monthlyRecords.forEach((record) => {
//     const key = formatDate(record.date);
//     monthlyMap[key] = record.status;
//   });

//   const monthlyAttendance = [];
//   for (
//     let d = new Date(firstDayOfMonth);
//     d <= lastDayOfMonth;
//     d.setDate(d.getDate() + 1)
//   ) {
//     const dateClone = new Date(d);
//     const dateStr = formatDate(dateClone);
//     let status = monthlyMap[dateStr];
//     if (!status) {
//       status = dateClone > today ? "Upcoming" : "Absent";
//     }
//     monthlyAttendance.push({ date: dateStr, status });
//   }

//   // 👉 Today check-in/out status
//   const todayStart = new Date();
//   todayStart.setUTCHours(0, 0, 0, 0);
//   const todayEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);

//   const todayRecords = await CheckInOut.find({
//     userId: objectId,
//     checkInTime: { $gte: todayStart, $lt: todayEnd },
//   });

//   let currentStatus = "checked-out";
//   if (todayRecords.length > 0) {
//     const lastRecord = todayRecords[todayRecords.length - 1];
//     if (lastRecord.status === "checked-in") currentStatus = "checked-in";
//   }



//   // ✅ Final Response
//   res.json({
//     success: true,
//     message: "User fetched successfully",
//     data: {
//       user,
//       weeklyAttendance: weeklyReport,
//       monthlyAttendance,
//       currentStatus,

//     },
//   });
// });




exports.getUserById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const objectId = new mongoose.Types.ObjectId(id);

  // 👉 Fetch user details
  const user = await User.findById(id)
    .select("-password")
    .populate("departmentId");

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found",
    });
  }

  // 👉 Weekly Attendance
  const dates = getWeekRange(); // Sunday to Saturday
  const start = new Date(dates[0]);
  const end = new Date(dates[6]);
  end.setHours(23, 59, 59, 999);

  const records = await Attendance.find({
    employeeId: objectId,
    date: { $gte: start, $lte: end },
  });

  const attendanceMap = {};
  records.forEach((record) => {
    const key = formatDate(record.date);
    attendanceMap[key] = record.status;
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);


  // 👉 Monthly Attendance
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
  const lastDayOfMonth = new Date(currentYear, currentMonth + 1, 0);

  const monthlyRecords = await Attendance.find({
    currentDoctorId: objectId,
    date: { $gte: firstDayOfMonth, $lte: lastDayOfMonth },
  });

  const monthlyMap = {};
  monthlyRecords.forEach((record) => {
    const key = formatDate(record.date);
    monthlyMap[key] = record.status;
  });

  const monthlyAttendance = [];
  for (
    let d = new Date(firstDayOfMonth);
    d <= lastDayOfMonth;
    d.setDate(d.getDate() + 1)
  ) {
    const dateClone = new Date(d);
    const dateStr = formatDate(dateClone);
    let status = monthlyMap[dateStr];
    if (!status) {
      status = dateClone > today ? "Upcoming" : "Absent";
    }
    monthlyAttendance.push({ date: dateStr, status });
  }

  // 👉 Today check-in/out status
  const todayStart = new Date();
  todayStart.setUTCHours(0, 0, 0, 0);
  const todayEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);

  const todayRecords = await CheckInOut.find({
    userId: objectId,
    checkInTime: { $gte: todayStart, $lt: todayEnd },
  });

  let currentStatus = "checked-out";
  if (todayRecords.length > 0) {
    const lastRecord = todayRecords[todayRecords.length - 1];
    if (lastRecord.status === "checked-in") currentStatus = "checked-in";
  }

  const referredCases = await CaseReferal.find({
    ReferencePhone: user.phoneNo,
  });


  // ✅ Final Response
  res.json({
    success: true,
    message: "User fetched successfully",
    data: {
      user,
      monthlyAttendance,
      currentStatus,
      referredCases,
    },
  });
});






exports.updateUserById = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  console.log(`🔷 Updating user: ${id}`);
  const user = await User.findById(id);

  if (!user) {
    console.error(`❌ User with ID ${id} not found`);
    return next(new ErrorHandler("User not found", 404));
  }

  const {
    userName,
    password,
    email,
    phoneNo,
    role,
    departmentId,
    gender,
    DateofBirth,
    address,
  } = req.body;

  const image_url = req.files?.image?.[0]?.path;

  try {
    if (email) user.email = email;
    if (phoneNo) user.phoneNo = phoneNo;

    if (password) {
      try {
        user.password = await bcrypt.hash(password, 10);
      } catch (err) {
        console.error("❌ Error hashing password", err);
        return next(new ErrorHandler("Failed to hash password", 500));
      }
    }

    if (userName) user.userName = userName;
    if (role) user.role = role;
    if (departmentId) user.departmentId = departmentId;
    if (gender) user.gender = gender;
    if (DateofBirth) user.DateofBirth = DateofBirth;
    if (address) user.address = address;
    if (image_url) user.image_url = image_url;

    await user.save();

    console.log("✅ User updated:", user._id);

    res.json({
      success: true,
      message: "User updated successfully",
      data: user,
    });
  } catch (err) {
    console.error(`❌ Error while updating user: ${err.message}`);
    return next(new ErrorHandler("Failed to update user", 500));
  }
});





// Highest User Point
exports.highgestUserPoint = async (req, res) => {
  try {
    const { type, month } = req.query;
    // type = "lifetime" | "month"
    // month format = "2025-09" (only if type=month)

    let query = { isDeleted: false, isBlocked: false };
    let users;

    if (type === "month") {
      if (!month) {
        return res.status(400).json({
          success: false,
          message: "Month is required in format YYYY-MM"
        });
      }

      // start & end of month
      const startDate = new Date(`${month}-01T00:00:00Z`);
      const endDate = new Date(new Date(startDate).setMonth(startDate.getMonth() + 1));

      query.createdAt = { $gte: startDate, $lt: endDate };

      users = await User.find(query)
        .select("userName email TotalPoints role departmentId image_url createdAt")
        .sort({ TotalPoints: -1 });

      return res.status(200).json({
        success: true,
        type: "month",
        month,
        data: users
      });
    }

    if (type === "lifetime") {
      users = await User.find(query)
        .select("userName email TotalPoints role departmentId image_url createdAt")
        .sort({ TotalPoints: -1 });

      return res.status(200).json({
        success: true,
        type: "lifetime",
        data: users
      });
    }

    return res.status(400).json({
      success: false,
      message: "Invalid type. Use type=month or lifetime"
    });

  } catch (error) {
    console.error("Error in highgestUserPoint:", error);
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};



// admin feilds count
// exports.getUserStats = async (req, res) => {
//   try {
//     const [roleData, deptData, caseReferralData] = await Promise.all([
//       // ✅ Unique role count from users
//       User.aggregate([
//         { $match: { isDeleted: false, isBlocked: false } },
//         { $group: { _id: "$role" } },
//         { $count: "totalRoles" }
//       ]),

//       // ✅ Unique department count from departments
//       Department.aggregate([
//         { $group: { _id: "$DepartmentName" } },
//         { $count: "totalDepartments" }
//       ]),

//       // ✅ CaseReferral count where ifForum = true
//       CaseReferal.aggregate([
//         { $match: { ifForum: true } },
//         { $count: "caseReferralCount" }
//       ])
//     ]);

//     const { query, search } = req.query;
//     let result = [];

//     if (query === "department") {
//       let match = {};
//       if (search) {
//         match.DepartmentName = { $regex: search, $options: "i" };
//       }

//       result = await Department.aggregate([
//         { $match: match },
//         { $project: { _id: 0, DepartmentName: 1 } }
//       ]);
//     }

//     else if (query === "role") {
//       let match = { isDeleted: false, isBlocked: false };
//       if (search) {
//         match.role = { $regex: search, $options: "i" };
//       }

//       result = await User.aggregate([
//         { $match: match },
//         { $group: { _id: "$role" } },
//         { $project: { _id: 0, role: "$_id" } }
//       ]);
//     }

//     else if (query === "isForum") {
//       let match = { ifForum: true }; // ✅ corrected field name
//       if (search) {
//         match.Forum = { $regex: search, $options: "i" }; // ✅ search inside Forum field instead of notes
//       }

//       result = await CaseReferal.aggregate([
//         { $match: match },
//         { $project: { _id: 0, Forum: 1, ForumReferredBY: 1, patientId: 1 } }
//       ]);
//     }


//     else if (query) {
//       // query param provided but invalid
//       return res.status(400).json({ message: "Invalid query parameter" });
//     }

//     // ✅ Final response
//     res.json({
//       totalRoles: roleData[0]?.totalRoles || 0,
//       totalDepartments: deptData[0]?.totalDepartments || 0,
//       Forum: caseReferralData[0]?.caseReferralCount || 0,
//       data: result
//     });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server Error" });
//   }
// };



exports.getUserStats = async (req, res) => {
  try {
    const [roleData, deptData, forumData] = await Promise.all([
      // ✅ Role count
      Role.aggregate([
        { $group: { _id: "$roleName" } },
        { $count: "totalRoles" }
      ]),

      // ✅ Department count
      Department.aggregate([
        { $group: { _id: "$DepartmentName" } },
        { $count: "totalDepartments" }
      ]),

      // ✅ Forum count
      isForum.aggregate([
        { $group: { _id: "$forumName" } },
        { $count: "totalForums" }
      ])
    ]);

    const { query, search } = req.query;
    let result = [];

    if (query === "department") {
      let match = {};
      if (search) {
        match.DepartmentName = { $regex: search, $options: "i" };
      }

      result = await Department.aggregate([
        { $match: match },
        { $project: { _id: 0, DepartmentName: 1 } }
      ]);
    }

    else if (query === "role") {
      let match = {};
      if (search) {
        match.roleName = { $regex: search, $options: "i" }; // ✅ correct field name
      }

      result = await Role.aggregate([
        { $match: match },
        { $project: { _id: 0, roleName: 1 } }
      ]);
    }

    else if (query === "isForum") {
      let match = {};
      if (search) {
        match.forumName = { $regex: search, $options: "i" }; // ✅ correct field name
      }

      result = await isForum.aggregate([
        { $match: match },
        { $project: { _id: 0, forumName: 1 } }
      ]);
    }

    else if (query) {
      return res.status(400).json({ message: "Invalid query parameter" });
    }

    // ✅ Final response
    res.json({
      totalRoles: roleData[0]?.totalRoles || 0,
      totalDepartments: deptData[0]?.totalDepartments || 0,
      totalForums: forumData[0]?.totalForums || 0,
      data: result
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};

