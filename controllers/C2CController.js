const C2CModel = require("../models/C2CModel");
const User = require("../models/userModels");
const Department = require("../models/departmentModel");
const asyncHandler = require("../utils/asyncHandler");
const geocoder = require("../utils/geocoder");
const { default: mongoose } = require("mongoose");
const CaseReferral = require("../models/caseReferralModel");
const Pipeline = require("../models/pipelineModel");
const pointsHistory  = require("../models/PointsHistoryModel");
const calculatePoints = require("../utils/calculatePoints");
const oneSignalService = require("../utils/commonFunction");
const Notification = require("../models/notificationModel");

exports.CreateC2C = asyncHandler(async (req, res, next) => {
  const { name, phone, Forum, referedBy, latitude, longitude, Notes, status } =
    req.body;

  if (!latitude || !longitude) {
    return res
      .status(400)
      .json({ success: false, message: "Latitude and Longitude are required" });
  }

  const lat = parseFloat(latitude);
  const lon = parseFloat(longitude);

  if (isNaN(lat) || isNaN(lon)) {
    return res.status(400).json({
      success: false,
      message: "Valid latitude and longitude required",
    });
  }

  // Default fallback
  let address = `${lat}, ${lon}`;

  try {
    const geoRes = await geocoder.reverse({ lat, lon });
    if (geoRes && geoRes.length > 0) {
      address = geoRes[0].formattedAddress || address;
    }
  } catch (err) {
    console.error("Geocoder error:", err.message);
  }
  const referredUser = await User.findOne({ phoneNo: referedBy });
  if (!referredUser) {
    return res.status(400).json({
      success: false,
      message: "referedBy phone number does not exist in users",
    });
  }
  // ✅ Get user with departmentId
  const user = await User.findById(req.user._id);
  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found",
    });
  }
 // 🟩 NEW: Restrict department managers from creating C2C
  if (["manager"].includes(user.role)) {
    return res.status(403).json({
      success: false,
      message: "Department Managers are not allowed to create C2C forms.",
    });
  }

  // ✅ Fetch department name using departmentId
  let departmentName = null;
  if (user.departmentId) {
    const department = await Department.findById(user.departmentId);
    if (department) {
      departmentName = department._id,
        checkDeparment = department.DepartmentName;
    }
  }

  try {
    const newC2C = await C2CModel.create({
      name,
      phone,
      Forum,
      referedBy,
      latitude: lat,
      longitude: lon,
      location: address,
      site_photo: req.sitePhotoUrl,
      requestedBy: req.user._id,
      Notes,
      status,
      deparment: departmentName,
      checkDeparment,
    });

// 🟩 NEW: Find Department Manager and send notification
const departmentManager = await User.findOne({
  departmentId: user.departmentId,
  role: { $in: ["manager"] },
});

if (departmentManager && departmentManager._id) {
  const heading = "🧾 New C2C Request Received";
  const message = `A new C2C form has been submitted by Dr. ${user.userName} from ${checkDeparment} department.`;

  try {
    await oneSignalService.sendToUsers(
      departmentManager._id.toString(),
      message,
      heading,
      { type: "C2C", c2cId: newC2C._id.toString() }
    );
    console.log("✅ Notification sent to Department Manager:", departmentManager.userName);
  } catch (error) {
    console.error("❌ Failed to send notification:", error.message);
  }

  // ✅ Always save notification in DB (🟩 Move inside the IF block)
  await Notification.create({
    title: heading,
    body: message,
    userId: departmentManager._id,
  });

} else {
  console.warn("⚠️ No department manager found for this department");
}

res.status(201).json({ success: true, data: newC2C });
  } catch (error) {
    next(error);
  }
});

exports.approveC2C = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  if (!["admin", "manager"].includes(req.user.role)) {
    return res.status(403).json({ success: false, message: "Not authorized" });
  }

  const c2c = await C2CModel.findById(id);
  if (!c2c)
    return res
      .status(404)
      .json({ success: false, message: "Care to connect not found" });


  const user = await User.findById(c2c.requestedBy);
  if (!user) {
    return res.status(400).json({ success: false, message: "Requested user not found" });
  }

  if (user.role === "manager" && req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Only admin can approve C2C created by a manager",
    });
  }

  // Only allow if status is Pending
  if (c2c.status !== "Pending") {
    return res.status(400).json({
      success: false,
      message: `Cannot approve, already ${c2c.status}`,
    });
  }

  // Manager can approve only if same department
  if (req.user.role === "manager") {
    const manager = await User.findById(req.user._id);
    if (!manager)
      return res
        .status(404)
        .json({ success: false, message: "Manager not found" });

    const managerDept = await Department.findById(manager.departmentId);
    if (!managerDept)
      return res
        .status(400)
        .json({ success: false, message: "Manager department not found" });

    if (c2c.checkDeparment !== managerDept.DepartmentName) {
      return res.status(403).json({
        success: false,
        message:
          "Managers can only approve care to connect within their own department",
      });
    }
  }

  // Update status to Approved
  c2c.status = "Approved";
  c2c.approvedBy = req.user._id;
  c2c.approvedAt = new Date();
  await c2c.save();

  
// ✅✅ Notification Message (role + requested user)
try {
  const approverRole =
    req.user.role === "admin"
      ? "Admin"
      : req.user.role === "manager"
      ? "Manager"
      : "Staff";

  const message = `Care to Connect requested by ${user.userName} has been approved by ${approverRole}.`;
  const heading = "🎉 C2C Approved!";

  await oneSignalService.sendToUsers(
    [user._id.toString()],
    heading,
    message,
    { c2cId: c2c._id.toString() }
  );
  // ✅ Always save notification in DB (🟩 Move inside the IF block)
  await Notification.create({
    title: heading,
    body: message,
    userId: user._id,
  });
  console.log(`✅ Notification sent to: ${user.userName}`);
} catch (error) {
  console.error("❌ Failed to send notification:", error.message);
}


  res
    .status(200)
    .json({ success: true, data: c2c, message: "C2C approved successfully" });
});

exports.rejectC2C = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  if (!["admin", "manager"].includes(req.user.role)) {
    return res.status(403).json({ success: false, message: "Not authorized" });
  }

  const c2c = await C2CModel.findById(id);
  if (!c2c)
    return res
      .status(404)
      .json({ success: false, message: "Care to connect not found" });

  // Only allow rejection if status is Pending
  if (c2c.status !== "Pending") {
    return res.status(400).json({
      success: false,
      message: `Cannot reject, already ${c2c.status}`,
    });
  }

  // Manager can reject only if same department
  if (req.user.role === "manager") {
    const manager = await User.findById(req.user._id);
    if (!manager)
      return res
        .status(404)
        .json({ success: false, message: "Manager not found" });

    const managerDept = await Department.findById(manager.departmentId);
    if (!managerDept)
      return res
        .status(400)
        .json({ success: false, message: "Manager department not found" });

    if (c2c.checkDeparment !== managerDept.DepartmentName) {
      return res.status(403).json({
        success: false,
        message:
          "Managers can only reject care to connect within their own department",
      });
    }
  }

  // Update status to Rejected
  c2c.status = "Rejected";
  c2c.rejectedBy = req.user._id;
  c2c.rejectedAt = new Date();
  await c2c.save();

 // ✅ Send Notification (same logic as approve)
  try {
    const user = await User.findById(c2c.requestedBy);
    if (!user) {
      return res.status(400).json({ success: false, message: "Requested user not found" });
    }

    const approverRole =
      req.user.role === "admin"
        ? "Admin"
        : req.user.role === "manager"
        ? "Manager"
        : "Staff";

    const heading = "❌ C2C Rejected";
    const message = `Care to Connect requested by ${user.userName} has been rejected by ${approverRole}.`;

    // 🔔 Send Push Notification via OneSignal
    await oneSignalService.sendToUsers(
      [user._id.toString()],
      heading,
      message,
      { c2cId: c2c._id.toString() }
    );

    // 💾 Save in Database
    await Notification.create({
      title: heading,
      body: message,
      userId: user._id,
    });

    console.log(`📨 Rejection notification sent to: ${user.userName}`);
  } catch (error) {
    console.error("❌ Failed to send rejection notification:", error.message);
  }



  res
    .status(200)
    .json({ success: true, data: c2c, message: "C2C rejected successfully" });
});

exports.getAllC2C = asyncHandler(async (req, res, next) => {
  let { page = 1, limit = 10, status } = req.query;

  page = parseInt(page);
  limit = parseInt(limit);

  // ✅ Only Manager allowed
  if (req.user.role !== "manager") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Only managers can view C2C requests.",
    });
  }

  // build match condition
  const match = { deparment: new mongoose.Types.ObjectId(req.user.departmentId) };
  if (status) match.status = status;

  const skip = (page - 1) * limit;

  const pipeline = [
    { $match: match },
    {
      $lookup: {
        from: "users",
        localField: "referedBy",
        foreignField: "phoneNo",
        as: "refereduser"
      }
    },

    // populate department
    {
      $lookup: {
        from: "departments", // 👈 must be the actual collection name in Mongo
        localField: "deparment",
        foreignField: "_id",
        as: "deparment",
      },
    },
    { $unwind: { path: "$deparment", preserveNullAndEmptyArrays: true } },
    {
      $facet: {
        data: [
          { $skip: skip },
          { $limit: limit },
        ],
        totalCount: [
          { $count: "count" }
        ]
      }
    }
  ];

  const result = await C2CModel.aggregate(pipeline);

  const c2cList = result[0]?.data || [];
  const total = result[0]?.totalCount[0]?.count || 0;

  res.status(200).json({
    success: true,
    data: c2cList,
    total,
    page,
    lastPage: Math.ceil(total / limit),
  });
});


exports.getRecentActivities = asyncHandler(async (req, res) => {
  try {
    let { page = 1, limit = 10 } = req.query;
    page = parseInt(page);
    limit = parseInt(limit);

    const skip = (page - 1) * limit;

    const c2c = await C2CModel.aggregate([
      {
        $match: {
          status: { $in: ["Approved", "Rejected"] }
        }
      },
      {
        $lookup: {
          from: "users",
          let: { referedByStr: { $toString: "$referedBy" } },
          pipeline: [
            {
              $addFields: {
                phoneLast10: {
                  $substrCP: [
                    "$phoneNo",
                    { $cond: [{ $gte: [{ $strLenCP: "$phoneNo" }, 10] }, { $subtract: [{ $strLenCP: "$phoneNo" }, 10] }, 0] },
                    10
                  ]
                }
              }
            },
            {
              $match: {
                $expr: { $eq: ["$phoneLast10", "$$referedByStr"] }
              }
            },
            { $project: { _id: 1, userName: 1, email: 1, phoneNo: 1 } }
          ],
          as: "referredUser"
        }


      },
      {
        $unwind: {
          path: "$referredUser",
          preserveNullAndEmptyArrays: true  // ✅ FIXED (important!)
        }
      },
      {
        $addFields: {
          diffMs: { $subtract: [new Date(), "$updatedAt"] }
        }
      },
      {
        $addFields: {
          diffSeconds: { $floor: { $divide: ["$diffMs", 1000] } },
          diffMinutes: { $floor: { $divide: ["$diffMs", 1000 * 60] } },
          diffHours: { $floor: { $divide: ["$diffMs", 1000 * 60 * 60] } },
          diffDays: { $floor: { $divide: ["$diffMs", 1000 * 60 * 60 * 24] } }
        }
      },
      {
        $addFields: {
          timeAgo: {
            $cond: [
              { $lt: ["$diffSeconds", 60] },
              { $concat: [{ $toString: "$diffSeconds" }, " seconds ago"] },
              {
                $cond: [
                  { $lt: ["$diffMinutes", 60] },
                  { $concat: [{ $toString: "$diffMinutes" }, " minutes ago"] },
                  {
                    $cond: [
                      { $lt: ["$diffHours", 24] },
                      {
                        $concat: [
                          { $toString: "$diffHours" }, " hours ",
                          { $toString: { $mod: ["$diffMinutes", 60] } }, " minutes ago"
                        ]
                      },
                      {
                        $concat: [
                          { $toString: "$diffDays" }, " days ",
                          { $toString: { $mod: ["$diffHours", 24] } }, " hours ",
                          { $toString: { $mod: ["$diffMinutes", 60] } }, " minutes ago"
                        ]
                      }
                    ]
                  }
                ]
              }
            ]
          }
        }
      },
      {
        $project: {
          name: 1,
          phone: 1,
          referedBy: 1,
          Notes: 1,
          status: 1,
          createdAt: 1,
          updatedAt: 1,
          timeAgo: 1,
          referredUser: {
            _id: "$referredUser._id",
            userName: "$referredUser.userName",
            email: "$referredUser.email",
            phoneNo: "$referredUser.phoneNo"
          }
        }
      },
      { $sort: { updatedAt: -1 } },
      { $skip: skip },     // 🔴 Pagination Skip
      { $limit: limit }    // 🔴 Pagination Limit
    ]);

    // 🔴 Count total activities
    const totalActivities = await C2CModel.countDocuments({
      status: { $in: ["Approved", "Rejected"] }
    });

    res.status(200).json({
      success: true,
      page,
      limit,
      totalPages: Math.ceil(totalActivities / limit),
      totalActivities,
      data: c2c
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET c2c status by userId
// exports.getc2cStatusByUserId = asyncHandler(async (req, res) => {
//   const userId = req.user?._id;

//   if (!userId) {
//     return res.status(401).json({
//       success: false,
//       message: "Unauthorized - User not logged in"
//     });
//   }

//   // 🔥 Direct C2CModel table la check pannrom
//   const c2cStatus = await C2CModel.find({ requestedBy: userId })
//    .select("name phone referedBy status")
//         .sort({ date: -1 }); 


//   res.status(200).json({
//     success: true,
//     data: c2cStatus
//   });
// });






exports.getc2cStatusByUserId = asyncHandler(async (req, res) => {
  const userId = req.user?._id;

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized - User not logged in"
    });
  }

  const c2cStatus = await C2CModel.find({ requestedBy: userId })
    .select("name phone referedBy status")
    .sort({ date: -1 });

  const results = [];
  for (const c2c of c2cStatus) {
    let refUser = null;

    if (c2c.referedBy) {
      refUser = await User.findOne({ phoneNo: c2c.referedBy })
        .select("userName phoneNo email");
    }

    results.push({
      ...c2c.toObject(),
      referedUser: refUser || null
    });
  }

  res.status(200).json({
    success: true,
    data: results
  });
});

// exports.getAllC2cs = asyncHandler(async (req, res) => {
//   let { page = 1, limit = 10 ,department,month, year,date  } = req.query;

//   // 🔴 Convert string -> number
//   page = parseInt(page);
//   limit = parseInt(limit);

//   const skip = (page - 1) * limit;
//  // 🔴 Build filter

// const filter = { status: "Pending" };
// if (department) {
//   filter.deparment = { $regex: new RegExp(department, "i") };  // 🔥 case-insensitive match
// }
//   if (date) {
//     const givenDate = new Date(date);
//     const startOfDay = new Date(givenDate.setHours(0, 0, 0, 0));
//     const endOfDay = new Date(givenDate.setHours(23, 59, 59, 999));

//     filter.createdAt = { $gte: startOfDay, $lte: endOfDay }; // ✅ fetch only that date's leaves
//   }


//   const leavesAggregation = await C2CModel.aggregate([
//     {
//       $match: filter   // 🔴 dynamic filter instead of hardcoded
//     },
//     {
//       $lookup: {
//         from: "users",
//         localField: "requestedBy",
//         foreignField: "_id",
//         as: "requestedBy",
//         pipeline: [
//           { $project: { userName: 1, email: 1, role: 1, totalLeaves: 1, TotalPoints: 1 } }
//         ]
//       }
//     },
//     {
//       $lookup: {
//         from: "users",
//         localField: "approvedBy",
//         foreignField: "_id",
//         as: "approvedBy",
//         pipeline: [
//           { $project: { userName: 1, email: 1, role: 1 } }
//         ]
//       }
//     },
//     {
//       $unwind: {
//         path: "$requestedBy",
//         preserveNullAndEmptyArrays: true
//       }
//     },
//     {
//       $unwind: {
//         path: "$approvedBy",
//         preserveNullAndEmptyArrays: true
//       }
//     },
//     { $sort: { createdAt: -1 } },
//     { $skip: skip },     // 🔴 Skip based on page
//     { $limit: limit }    // 🔴 Limit per page
//   ]);

//   // 🔴 Get count with same filter
//   const totalc2CModel = await C2CModel.countDocuments({ status: "Pending" });


//   const now = new Date();
//   const queryMonth = month ? parseInt(month) - 1 : now.getMonth();
//   const queryYear = year ? parseInt(year) : now.getFullYear();
//   const c2CModel = await C2CModel.find();

//   const daysInMonth = new Date(queryYear, queryMonth + 1, 0).getDate();

//   // Initialize verify object for all days
//   const verify = {};
//   for (let i = 1; i <= daysInMonth; i++) {
//     verify[`day${i}`] = 0;
//   }

//   // Group leaves by day
//   const c2CModelByDay = {};
//   c2CModel.forEach((c2CModel) => {
//     const createdDate = new Date(c2CModel.createdAt);
//     if (createdDate.getMonth() !== queryMonth || createdDate.getFullYear() !== queryYear) return;
//     const day = createdDate.getDate();
//     if (!c2CModelByDay[day]) c2CModelByDay[day] = [];
//     c2CModelByDay[day].push(c2CModel);
//   });

//   // Calculate verify only for past and current days
//   const lastDayToCheck = (queryMonth === now.getMonth() && queryYear === now.getFullYear()) ? now.getDate() : daysInMonth;

//   for (let day = 1; day <= lastDayToCheck; day++) {
//     const dayc2C = c2CModelByDay[day];
//     if (!dayc2C) continue;

//     let dayVerify = 0;
//     for (const c2C of dayc2C) {
//       if (c2C.status === "Pending") {
//         dayVerify = 1; // Pending highest priority
//         break;
//       } else if (c2C.status === "Approved" || c2C.status === "Rejected") {
//         if (dayVerify < 2) dayVerify = 2; // upgrade if lower
//       }
//     }
//     verify[`day${day}`] = dayVerify;
//   }

//   res.status(200).json({
//     success: true,
//     page,
//     limit,
//     totalPages: Math.ceil(totalc2CModel / limit),  // 🔴 Total pages
//     // totalLeaves,  // 🔴 Total items
//     data: leavesAggregation,
//      month: queryMonth + 1,
//     year: queryYear,
//     verify,
//   });
// });


exports.getAllC2cs = asyncHandler(async (req, res) => {
  let { page = 1, limit = 10, checkDeparment, month, year, date } = req.query;

  page = parseInt(page);
  limit = parseInt(limit);
  const skip = (page - 1) * limit;

  // 🔴 Build filter
  const filter = { status: "Pending" };

  if (checkDeparment) {
    // 🟢 FIX HERE
    const cleanedDepartment = checkDeparment.replace(/['"]/g, "").trim();
    filter.checkDeparment = { $regex: new RegExp(cleanedDepartment, "i") };
  }

  if (date) {
    const givenDate = new Date(date);
    const startOfDay = new Date(givenDate.setHours(0, 0, 0, 0));
    const endOfDay = new Date(givenDate.setHours(23, 59, 59, 999));
    filter.createdAt = { $gte: startOfDay, $lte: endOfDay };
  }

  // 🟢 NEW → Month & Year filter added here
  if (month && year) {
    const queryMonth = parseInt(month) - 1; // JS months are 0-based
    const queryYear = parseInt(year);

    const startDate = new Date(queryYear, queryMonth, 1);
    const endDate = new Date(queryYear, queryMonth + 1, 0, 23, 59, 59, 999);

    filter.createdAt = { $gte: startDate, $lte: endDate };
  }




  // 🟢 This will now respect month & year filter too
  const c2cAggregation = await C2CModel.aggregate([
    { $match: filter },
    {
      $lookup: {
        from: "users",
        localField: "requestedBy",
        foreignField: "_id",
        as: "requestedBy",
        pipeline: [
          { $project: { userName: 1, email: 1, role: 1, totalLeaves: 1, TotalPoints: 1 } }
        ]
      }
    },
    {
      $lookup: {
        from: "users",
        localField: "approvedBy",
        foreignField: "_id",
        as: "approvedBy",
        pipeline: [
          { $project: { userName: 1, email: 1, role: 1 } }
        ]
      }

    },
    {
      $lookup: {
        from: "users",
        let: { refPhone: "$referedBy" },
        pipeline: [
          { $match: { $expr: { $eq: [{ $toString: "$phoneNo" }, "$$refPhone"] } } },
          { $project: { userName: 1, phoneNo: 1 } }
        ],
        as: "referredUser"
      }
    }
    ,
    { $unwind: { path: "$requestedBy", preserveNullAndEmptyArrays: true } },
    { $unwind: { path: "$approvedBy", preserveNullAndEmptyArrays: true } },
    { $unwind: { path: "$referredUser", preserveNullAndEmptyArrays: true } },
    { $sort: { createdAt: -1 } },
    { $skip: skip },
    { $limit: limit }
  ]);


  // 🟢 Count also uses same filter now
  const totalc2CModel = await C2CModel.countDocuments(filter);

  // 🔵 verify object logic stays same
  const now = new Date();
  const queryMonth = month ? parseInt(month) - 1 : now.getMonth();
  const queryYear = year ? parseInt(year) : now.getFullYear();
  const c2CModel = await C2CModel.find();

  const daysInMonth = new Date(queryYear, queryMonth + 1, 0).getDate();
  const verify = {};

  for (let i = 1; i <= daysInMonth; i++) {
    verify[`day${i}`] = 0;
  }

  const c2CModelByDay = {};
  c2CModel.forEach((c2CModel) => {
    const createdDate = new Date(c2CModel.createdAt);
    if (createdDate.getMonth() !== queryMonth || createdDate.getFullYear() !== queryYear) return;
    const day = createdDate.getDate();
    if (!c2CModelByDay[day]) c2CModelByDay[day] = [];
    c2CModelByDay[day].push(c2CModel);
  });

  const lastDayToCheck = (queryMonth === now.getMonth() && queryYear === now.getFullYear()) ? now.getDate() : daysInMonth;

  for (let day = 1; day <= lastDayToCheck; day++) {
    const dayc2C = c2CModelByDay[day];
    if (!dayc2C) continue;

    let dayVerify = 0;
    for (const c2C of dayc2C) {
      if (c2C.status === "Pending") {
        dayVerify = 1;
        break;
      } else if (c2C.status === "Approved" || c2C.status === "Rejected") {
        if (dayVerify < 2) dayVerify = 2;
      }
    }
    verify[`day${day}`] = dayVerify;
  }

  res.status(200).json({
    success: true,
    page,
    limit,
    totalPages: Math.ceil(totalc2CModel / limit),
    data: c2cAggregation,
    month: queryMonth + 1,
    year: queryYear,
    verify,
  });
});


exports.updatePointsByPatientId = async (req, res) => {
  try {
    const { amount, percentage } = req.body;
    const { patientId } = req.params;
    console.log(patientId);

    if (!patientId || !amount) {
      return res.status(400).json({ message: "patientId and amount are required" });
    }

    if (!mongoose.Types.ObjectId.isValid(patientId)) {
      return res.status(400).json({ message: "Invalid patientId format" });
    }

    const patientCase = await CaseReferral.findById(patientId);
    if (!patientCase) {
      return res.status(404).json({ message: "Patient case not found" });
    }

    if (patientCase.status === "complete") {
      return res.status(400).json({ message: "its already marked as complete." });
    }

    if (patientCase.status !== "ipDishcharge") {
      return res.status(400).json({
        message: `Pipeline status is not as ipDischarge`
      });
    }
    // ✅ Check pipeline status BEFORE any update
    const pipelineRecord = await Pipeline.findOne({ patientId: patientId });


    if (!pipelineRecord) {
      return res.status(404).json({ message: "No pipeline record found for this patient" });
    }

    let newPoints = calculatePoints(amount, percentage || 2);
    let doubled = false;
    // if ("is2x" in patientCase)
    if (patientCase.is2x){
      newPoints = newPoints * 2;
      doubled = true;
    }
    
    patientCase.points = (patientCase.points || 0) + newPoints;
    await patientCase.save();

    const referencePhone = patientCase.ReferencePhone?.trim();
    if (!referencePhone) {
      return res.status(400).json({ message: "No ReferencePhone found for patient case" });
    }

    const referringUser = await User.findOne({
      phoneNo: { $regex: `^${referencePhone}$`, $options: "i" }
    });

    if (!referringUser) {
      return res.status(404).json({ message: "Referring user not found" });
    }

    referringUser.TotalPoints = (referringUser.TotalPoints || 0) + newPoints;
    await referringUser.save();

    await CaseReferral.updateOne({ _id: patientId }, { $set: { status: "complete" } });

    const pipe = await Pipeline.findOneAndUpdate(
      {
        patientId: patientId,
        caseClosestatus: { $eq: "IP Discharge" }
      },
      {
        $set: { caseClosestatus: "complete" }
      },
      { new: true }
    );

// 🟩 NEW — save entry in points history
    await pointsHistory.create({
      userId: referringUser._id,
      reason: `case referral (${patientCase.patientName || "Unknown"})`,
      earnedPoints: newPoints,
      type: "add",
      from:"careconnect"
    });


    res.status(200).json({
       message: doubled
    ? "Points added (double applied!) and pipeline status updated to complete"
    : "Points added and pipeline status updated to complete",
      patientId,
      percentageUsed: percentage || 2,
      addedPointsThisTime: newPoints,
      Points: patientCase.points,
      TotalPoints: referringUser.TotalPoints,
      is2xApplied: patientCase.is2x 
    });

  } catch (error) {
    console.error("Error updating points:", error);
    res.status(500).json({ message: "Server error" });
  }
};
