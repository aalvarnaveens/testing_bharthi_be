
const CheckInOut = require("../models/checkIncheckOutModel");
const User = require("../models/userModels");
const DepartmentModel = require("../models/departmentModel");
const Attendances = require('../models/attendanceModel');

const mongoose = require("mongoose");
const geocoder = require("../utils/geocoder");
const Department = require("../models/departmentModel");
const asyncHandler = require("../utils/asyncHandler");




// check out after 8 hrs

exports.checkIn = async (req, res) => {
  try {
    const { userId, latitude, longitude } = req.body;
    const liveImage = req.files?.liveImage?.[0]?.path; // assuming multer fields setup

    // Validate location data
    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: "Latitude and Longitude are required"
      });
    }

    // ✅ Prevent check-in if today's attendance is "Leave" or "Absent"
function getISTStartOfDay(date = new Date()) {
  const istOffset = 5.5 * 60 * 60 * 1000;
  const utcDate = new Date(date.getTime() + istOffset);
  const yyyy = utcDate.getUTCFullYear();
  const mm = utcDate.getUTCMonth();
  const dd = utcDate.getUTCDate();
  const istMidnight = new Date(Date.UTC(yyyy, mm, dd));
  return istMidnight;
}

const todayStarts = getISTStartOfDay();
const todayEnds = new Date(todayStarts.getTime() + 24 * 60 * 60 * 1000);

const blockedAttendance = await Attendances.findOne({
  currentDoctorId: userId,
  date: { $gte: todayStarts, $lt: todayEnds },
  status: { $in: ["Leave", "Absent"] }
});

if (blockedAttendance) {
  return res.status(400).json({
    success: false,
    message: `Cannot check-in today (${todayStarts.toISOString().split("T")[0]}) because status is "${blockedAttendance.status}".`
  });
}
    // Check if user already checked-in
    const alreadyCheckedIn = await CheckInOut.findOne({
      userId,
      status: "checked-in"
    });

    if (alreadyCheckedIn) {
      return res.status(400).json({
        success: false,
        message: "Already checked-in!"
      });
    }

    // Reverse geocode location to address
    const geoRes = await geocoder.reverse({ lat: latitude, lon: longitude });
    const address = geoRes[0]?.formattedAddress || `${latitude}, ${longitude}`;

    // Mark check-in
    const checkInData = await CheckInOut.create({
      userId,
      checkInTime: new Date(),
      status: "checked-in",
      attendance: "present",
      liveImage,
      checkInLatitude: latitude,
      checkInLongitude: longitude,
      checkInAddress: address,
    });

    // Check if today's attendance already marked
    function getISTStartOfDay(date = new Date()) {
  const istOffset = 5.5 * 60 * 60 * 1000;
  const utcDate = new Date(date.getTime() + istOffset);
  const yyyy = utcDate.getUTCFullYear();
  const mm = utcDate.getUTCMonth();
  const dd = utcDate.getUTCDate();
  const istMidnight = new Date(Date.UTC(yyyy, mm, dd)); // UTC version of IST midnight
  return istMidnight;
}
   const todayStart = getISTStartOfDay();;
  const todayEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);
    
    

    const existingAttendance = await Attendances.findOne({
      currentDoctorId: userId,
      date: { $gte: todayStart, $lt: todayEnd }
    });

    // If not marked, create attendance for today
    if (!existingAttendance) {
      await Attendances.create({
        currentDoctorId: userId,
        date: todayStart, // normalized to 00:00:00
        status: "Present"
      });
    }

    // Respond to client
    res.status(201).json({
      success: true,
      message: "Checked-in successfully",
      data: checkInData
    });

  } catch (err) {
    console.error("Check-in error:", err);
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

 

// exports.checkOut = async (req, res) => {
//   try {
//     const { userId,latitude, longitude } = req.body;
//  if (!latitude || !longitude) {
//       return res.status(400).json({ success: false, message: "Latitude and Longitude required" });
//     }

//     const active = await CheckInOut.findOne({ userId, status: "checked-in" }).sort({ createdAt: -1 });

//     if (!active) {
//       return res.status(400).json({ success: false, message: "No active check-in found!" });
//     }
//    const geoRes = await geocoder.reverse({ lat: latitude, lon: longitude });
//     const address = geoRes[0]?.formattedAddress || `${latitude}, ${longitude}`;
//     const now = new Date();

//     active.checkOutTime = now; 
//     active.status = "checked-out";
//     active.type = "manual";
//     active.address=address,
//     await active.save();

//     res.status(200).json({
//       success: true,
//       message: "Checked-out successfully",
//       data: active
//     });

//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// };

// exports.checkIn = async (req, res) => {
//   try {
//     const { userId,latitude, longitude } = req.body;
//     const liveImage = req.files?.liveImage?.[0]?.path;


//     if (!latitude || !longitude) {
//       return res.status(400).json({ success: false, message: "Latitude and Longitude required" });
//     }

//     const active = await CheckInOut.findOne({ userId, status: "checked-in" });
//     if (active) {
//       return res.status(400).json({ success: false, message: "Already checked-in!" });
//     }


//     const geoRes = await geocoder.reverse({ lat: latitude, lon: longitude });
//     const address = geoRes[0]?.formattedAddress || `${latitude}, ${longitude}`;

//     const checkIn = await CheckInOut.create({
//       userId,
//       checkInTime: new Date(),
//       status: "checked-in",
//       attendance:"present",
//       checkInLatitude:latitude,
//       checkInLongitude:longitude,
//      checkInAddress:address,
//     });

//     res.status(201).json({ success: true, message: "Checked-in successfully", data: checkIn });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };


exports.checkOut = async (req, res) => {
  try {
    const { userId, latitude, longitude } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: "Latitude and Longitude required"
      });
    }

    const active = await CheckInOut.findOne({
      userId,
      status: "checked-in"
    }).sort({ createdAt: -1 });

    if (!active) {
      return res.status(400).json({
        success: false,
        message: "No active check-in found!"
      });
    }

    // Get address from coordinates
    const geoRes = await geocoder.reverse({ lat: latitude, lon: longitude });
    const address = geoRes[0]?.formattedAddress || `${latitude}, ${longitude}`;

    // Update fields
    active.checkOutTime = new Date();
    active.status = "checked-out";
    active.type = "manual";
    active.checkOutLatitude = latitude;
    active.checkOutLongitude = longitude;
    active.checkOutAddress = address;


    await active.save();

    res.status(200).json({
      success: true,
      message: "Checked-out successfully",
      data: active
    });

  } catch (err) {
    console.error("Check-out Error:", err);
    res.status(500).json({
      success: false,
      message: err.message || "Internal Server Error"
    });
  }
};







// without sort

// exports.getAll = async (req, res) => {
//   try {
//     const { date, search, role, dep, attendance } = req.query;

//     // ----------------- Department filter setup -----------------
//     let userFilter = {};
//     if (search) {
//       userFilter.$or = [
//         { userName: { $regex: search, $options: "i" } },
//         { phoneNo: { $regex: search, $options: "i" } }
//       ];
//     }
//     if (role) userFilter.role = role;

//     if (dep) {
//       let depId = dep;
//       if (!/^[0-9a-fA-F]{24}$/.test(dep)) {
//         // 🔹 FIX: Typo corrected (departmentId) & populate not needed here
//         const departmentDoc = await Department.findOne({
//           DepartmentName: { $regex: dep, $options: "i" }
//         });
//         if (!departmentDoc) {
//           return res.json({
//             success: true,
//             message: `No department found for ${dep}`,
//             data: []
//           });
//         }
//         depId = departmentDoc._id;
//       }
//       userFilter.departmentId = depId;
//     }

//     // ----------------- PRESENT attendance filter -----------------
//     if (attendance && attendance.toLowerCase() === "present") {
//       let filter = { checkOutTime: { $ne: null }, attendance: "present" };

//       if (date) {
//         const selectedDate = new Date(date);
//         if (isNaN(selectedDate)) {
//           return res.status(400).json({ success: false, message: "Invalid date format. Use YYYY-MM-DD" });
//         }
//         const startOfDay = new Date(selectedDate.setHours(0, 0, 0, 0));
//         const endOfDay = new Date(selectedDate.setHours(23, 59, 59, 999));
//         filter.checkInTime = { $gte: startOfDay, $lte: endOfDay };
//       }

//       // 🔹 CHANGE: Populate departmentId inside userId
//       let query = CheckInOut.find(filter).populate({
//         path: "userId",
//         match: userFilter,
//         populate: { path: "departmentId", model: "Department" } // <-- POPULATE DEPARTMENT
//       }).lean();

//       const checkins = (await query).filter(cio => cio.userId !== null);
//       return res.json({
//         success: true,
//         attendance: "present",
//         count: checkins.length,
//         data: checkins
//       });
//     }

//     // ----------------- ABSENT attendance filter -----------------
//     if (attendance && attendance.toLowerCase() === "absent") {
//       if (!date) {
//         return res.status(400).json({ success: false, message: "Date is required for absent filter" });
//       }

//       const selectedDate = new Date(date);
//       if (isNaN(selectedDate)) {
//         return res.status(400).json({ success: false, message: "Invalid date format. Use YYYY-MM-DD" });
//       }
//       const startOfDay = new Date(selectedDate.setHours(0, 0, 0, 0));
//       const endOfDay = new Date(selectedDate.setHours(23, 59, 59, 999));

//       // 🔹 CHANGE: Populate departmentId when finding users
//       const allUsers = await User.find(userFilter)
//         .populate({ path: "departmentId", model: "Department" }) // <-- POPULATE DEPARTMENT
//         .lean();

//       const presentUsers = await CheckInOut.find({
//         userId: { $in: allUsers.map(u => u._id) },
//         checkInTime: { $gte: startOfDay, $lte: endOfDay },
//         attendance: "present"
//       }).select("userId");

//       const presentIds = presentUsers.map(p => p.userId.toString());
//       const absentUsers = allUsers.filter(u => !presentIds.includes(u._id.toString()));

//       return res.json({
//         success: true,
//         attendance: "absent",
//         count: absentUsers.length,
//         data: absentUsers
//       });
//     }

//     // ----------------- Normal flow (no attendance filter) -----------------
//     let filter = { checkOutTime: { $ne: null } };

//     if (date) {
//       const selectedDate = new Date(date);
//       if (isNaN(selectedDate)) {
//         return res.status(400).json({ success: false, message: "Invalid date format. Use YYYY-MM-DD" });
//       }
//       const startOfDay = new Date(selectedDate.setHours(0, 0, 0, 0));
//       const endOfDay = new Date(selectedDate.setHours(23, 59, 59, 999));
//       filter.checkInTime = { $gte: startOfDay, $lte: endOfDay };
//     }

//     // 🔹 CHANGE: Populate departmentId inside userId
//     let query = CheckInOut.find(filter).populate({
//       path: "userId",
//       match: userFilter,
//       populate: { path: "departmentId", model: "Department" } // <-- POPULATE DEPARTMENT
//     }).lean();

//     const checkins = (await query).filter(cio => cio.userId !== null);

//     if (!checkins.length) {
//       return res.json({
//         success: true,
//         message: (date || search || role || dep) ? "No matching records found" : "No data found",
//         data: []
//       });
//     }

//     // Map users with earliest check-in & latest check-out
//     const userMap = {};
//     checkins.forEach(cio => {
//       const userId = cio.userId._id.toString();
//       if (!userMap[userId]) {
//         userMap[userId] = {
//           ...cio.userId,
//           earliestCheckIn: cio.checkInTime || null,
//       latestCheckOut: cio.checkOutTime || null,
//          attendance: cio.attendance, 
//       type: cio.type || null  ,
//           totalSeconds: 0
//         };
//       }
//       const durationSec = (new Date(cio.checkOutTime) - new Date(cio.checkInTime)) / 1000;
//       if (cio.checkInTime < userMap[userId].earliestCheckIn) {
//         userMap[userId].earliestCheckIn = cio.checkInTime;
//       }
//       if (cio.checkOutTime > userMap[userId].latestCheckOut) {
//         userMap[userId].latestCheckOut = cio.checkOutTime;
//       }
//       userMap[userId].totalSeconds += durationSec;
//     });

//  const formatTime12 = d => {
//   if (!d) return null; // null handle
//   const date = new Date(d);
//   if (isNaN(date)) return null; // invalid date handle
//   let hours = date.getHours();
//   const minutes = date.getMinutes().toString().padStart(2, "0");
//   const ampm = hours >= 12 ? "PM" : "AM";
//   hours = hours % 12 || 12;
//   return `${hours.toString().padStart(2, "0")}:${minutes} ${ampm}`;
// };

//  const formatDate = d => {
//   if (!d) return null; // null handle
//   const dt = new Date(d);
//   if (isNaN(dt)) return null; // invalid date handle
//   return dt.toISOString().split("T")[0];
// };

//     const final = Object.values(userMap).map(u => ({
//       ...u,
//       checkInDate: formatDate(u.earliestCheckIn),
//       checkInTime: formatTime12(u.earliestCheckIn),
//       checkOutDate: formatDate(u.latestCheckOut),
//       checkOutTime: formatTime12(u.latestCheckOut),
//       totalHours: +(u.totalSeconds / 3600).toFixed(2)
//     }));

//     res.json({
//       success: true,
//       date: date || null,
//       search: search || null,
//       role: role || null,
//       department: dep || null,
//       data: final
//     });

//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// };



exports.getAll = async (req, res) => {
  try {
    const { date, search, role, dep, attendance, page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const limitVal = parseInt(limit);

    // -------------------- Department filter setup --------------------
    let matchUsers = {};
    if (search) {
      matchUsers.$or = [
        { userName: { $regex: search, $options: "i" } },
        { phoneNo: { $regex: search, $options: "i" } }
      ];
    }
    if (role) matchUsers.role = role;

    if (dep) matchUsers["user.department.DepartmentName"] = { $regex: dep, $options: "i" };

    // -------------------- Attendance date filter --------------------
    let matchCheckIn = {};
    if (date) {
      const selectedDate = new Date(date);
      if (isNaN(selectedDate)) {
        return res.status(400).json({ success: false, message: "Invalid date format. Use YYYY-MM-DD" });
      }
      const startOfDay = new Date(selectedDate.setHours(0, 0, 0, 0));
      const endOfDay = new Date(selectedDate.setHours(23, 59, 59, 999));
      matchCheckIn.checkInTime = { $gte: startOfDay, $lte: endOfDay };
    }

    if (attendance?.toLowerCase() === "present") {
      matchCheckIn.attendance = "present";
      matchCheckIn.checkOutTime = { $ne: null };
    }

    // -------------------- Aggregation --------------------
    let pipeline = [
      { $match: matchCheckIn },

      // Join user
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "user"
        }
      },
      { $unwind: "$user" },

      // Join department
      {
        $lookup: {
          from: "departments",
          localField: "user.departmentId",
          foreignField: "_id",
          as: "user.department"
        }
      },
      { $unwind: { path: "$user.department", preserveNullAndEmptyArrays: true } },

      // Apply search / role / department filter
      {
        $match: {
          ...(search && {
            $or: [
              { "user.userName": { $regex: search, $options: "i" } },
              { "user.phoneNo": { $regex: search, $options: "i" } }
            ]
          }),
          ...(role && { "user.role": role }),
          ...(dep && { "user.department.DepartmentName": { $regex: dep, $options: "i" } })
        }
      },
      { $sort: { checkInTime: -1 } },
      // Group by user
      {
        $group: {
          _id: "$user._id",
          userName: { $first: "$user.userName" },
          phoneNo: { $first: "$user.phoneNo" },
          role: { $first: "$user.role" },
          department: { $first: "$user.department" },
          earliestCheckIn: { $min: "$checkInTime" },
          latestCheckOut: { $max: "$checkOutTime" },
          attendance: { $first: "$attendance" }, // now from latest check-in
          type: { $first: "$type" },
          totalSeconds: {
            $sum: { $divide: [{ $subtract: ["$checkOutTime", "$checkInTime"] }, 1000] }
          }
        }
      },
      { $sort: { earliestCheckIn: -1 } },
      // Add fields
      {
        $addFields: {
          totalHours: { $round: [{ $divide: ["$totalSeconds", 3600] }, 2] }
        }
      }
    ];
    // Sort: highlight match first
    pipeline.push({
      $sort: search
        ? { "highlight.userName": -1, "highlight.phoneNo": -1 }
        : { userName: 1 }
    });

    // Count total before pagination
    const countPipeline = [...pipeline, { $count: "total" }];
    const countResult = await CheckInOut.aggregate(countPipeline);
    const totalCount = countResult[0]?.total || 0;
    const totalPages = Math.ceil(totalCount / limitVal);

    // Pagination
    pipeline.push({ $skip: skip }, { $limit: limitVal });

    const data = await CheckInOut.aggregate(pipeline);

    // Format time/date
    const formatTime12 = d => {
      if (!d) return null;
      const date = new Date(d);
      if (isNaN(date)) return null;
      let hours = date.getHours();
      const minutes = date.getMinutes().toString().padStart(2, "0");
      const ampm = hours >= 12 ? "PM" : "AM";
      hours = hours % 12 || 12;
      return `${hours.toString().padStart(2, "0")}:${minutes} ${ampm}`;
    };
    const formatDate = d => {
      if (!d) return null;
      const dt = new Date(d);
      if (isNaN(dt)) return null;
      return dt.toISOString().split("T")[0];
    };

    const finalData = data.map(u => ({
      ...u,
      checkInDate: formatDate(u.earliestCheckIn),
      checkInTime: formatTime12(u.earliestCheckIn),
      checkOutDate: formatDate(u.latestCheckOut),
      checkOutTime: formatTime12(u.latestCheckOut)
    }));

    res.json({
      success: true,
      page: parseInt(page),
      limit: limitVal,
      totalPages,
      totalCount,
      data: finalData
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.getUserattendancedata = asyncHandler(async (req, res) => {
  const user = req.user;


})





