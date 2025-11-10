// controllers/leaveFormController.js
const LeaveForm = require("../models/leaveFormModel");
const asyncHandler = require("../utils/asyncHandler");
const Attendance = require("../models/attendanceModel");
const User = require("../models/userModels");
const Department = require("../models/departmentModel");
const pointsHistory  = require("../models/PointsHistoryModel");

const mongoose = require("mongoose");
// Create Leave Request


// exports.createLeaveForm = asyncHandler(async (req, res) => {
//   const { LeaveType, date, reason } = req.body;

//   if (!LeaveType || !date || !reason) {
//     return res.status(400).json({
//       success: false,
//       message: "All fields are required"
//     });
//   }

//   // ✅ Ensure date is valid
//   const leaveDate = new Date(date);
//   if (isNaN(leaveDate.getTime())) {
//     return res.status(400).json({
//       success: false,
//       message: "Invalid date format. Use YYYY-MM-DD"
//     });
//   }
//   const formattedDate = leaveDate.toISOString().split("T")[0];

//   // Validation rules
//   const today = new Date();
//   const todayFormatted = today.toISOString().split("T")[0];

//   if (LeaveType === "Casual Leave" && formattedDate <= todayFormatted) {
//     return res.status(400).json({
//       success: false,
//       message: "Casual leave date must be in the future (not today or past dates)"
//     });
//   }

//   if (LeaveType === "Sick Leave" && formattedDate < todayFormatted) {
//     return res.status(400).json({
//       success: false,
//       message: "Sick leave date cannot be in the past"
//     });
//   }

//   // ✅ Prevent multiple leave applications for the same date by the same user
//   const existingLeave = await LeaveForm.findOne({
//     requestedBy: req.user._id,
//     date: formattedDate
//   });

//   if (existingLeave) {
//     return res.status(400).json({
//       success: false,
//       message: `You have already applied for leave on ${formattedDate}`
//     });
//   }

//   // ✅ Get user with departmentId
//   const user = await User.findById(req.user._id);
//   if (!user) {
//     return res.status(404).json({
//       success: false,
//       message: "User not found"
//     });
//   }

//   // ✅ Fetch department name using departmentId
//   let departmentName = null;
//   if (user.departmentId) {
//     const department = await Department.findById(user.departmentId);
//     if (department) {
//       departmentName = department.DepartmentName; // 🔥 Correct field name
//     }
//   }

//   // ✅ Save Leave with department name
//   const leave = await LeaveForm.create({
//     LeaveType,
//     date: formattedDate,
//     reason,
//     requestedBy: req.user._id,
//     deparment: departmentName || "Unknown",
//     document:req.documentUrl


//   });


//   res.status(201).json({
//     success: true,
//     message: "Leave request submitted",
//     data: leave
//   });
// });



// exports.createLeaveForm = asyncHandler(async (req, res) => {
//   let { LeaveType, date, reason } = req.body;

//   if (!LeaveType || !date || !reason) {
//     return res.status(400).json({
//       success: false,
//       message: "All fields are required"
//     });
//   }

//   const dates = Array.isArray(date) ? date : [date];
//   const todayFormatted = new Date().toISOString().split("T")[0];

//   const user = await User.findById(req.user._id);
//   if (!user) {
//     return res.status(404).json({
//       success: false,
//       message: "User not found"
//     });
//   }

//   let departmentName = null;
//   if (user.departmentId) {
//     const department = await Department.findById(user.departmentId);
//     if (department) departmentName = department.DepartmentName;
//   }

//   // Format all dates
//   const formattedDates = dates.map(d => new Date(d).toISOString().split("T")[0]);

//   // Check which dates already exist
//   const existingLeaves = await LeaveForm.find({
//     requestedBy: req.user._id,
//     date: { $in: formattedDates }
//   });

//   if (existingLeaves.length > 0) {
//     const existingDates = existingLeaves.map(l => l.date).join(", ");
//     return res.status(400).json({
//       success: false,
//       message: `You have already applied for leave on: ${existingDates}`
//     });
//   }

//   const createdLeaves = [];

//   for (let d of formattedDates) {
//     if (LeaveType === "Casual Leave" && d <= todayFormatted) {
//       return res.status(400).json({
//         success: false,
//         message: `Casual leave date must be in the future: ${d}`
//       });
//     }

//     if (LeaveType === "Sick Leave" && d < todayFormatted) {
//       return res.status(400).json({
//         success: false,
//         message: `Sick leave date cannot be in the past: ${d}`
//       });
//     }

//     const leave = await LeaveForm.create({
//       LeaveType,
//       date: d,
//       reason,
//       requestedBy: req.user._id,
//       deparment: departmentName || "Unknown",
//       document: req.documentUrl
//     });

//     createdLeaves.push(leave);
//   }

//   res.status(201).json({
//     success: true,
//     message: "Leave request submitted",
//     data: createdLeaves
//   });
// });
// exports.createLeaveForm = asyncHandler(async (req, res) => {
//   let { LeaveType, date, reason } = req.body;

//   if (!LeaveType || !date || !reason) {
//     return res.status(400).json({
//       success: false,
//       message: "All fields are required"
//     });
//   }

//   const dates = Array.isArray(date) ? date : [date];
//   const todayFormatted = new Date().toISOString().split("T")[0];

//   const user = await User.findById(req.user._id);
//   if (!user) {
//     return res.status(404).json({
//       success: false,
//       message: "User not found"
//     });
//   }

//   let departmentName = null;
//   if (user.departmentId) {
//     const department = await Department.findById(user.departmentId);
//     if (department) departmentName = department.DepartmentName;
//   }

//   // Format all dates

// // Format all dates and remove duplicates
// const formattedDates = [...new Set(dates.map(d => {
//   const [year, month, day] = d.split("-");
//   const y = year;
//   const m = String(month).padStart(2, "0");
//   const dd = String(day).padStart(2, "0");
//   return `${y}-${m}-${dd}`;
// }))];



//   // Check which dates already exist
//   const existingLeaves = await LeaveForm.find({
//     requestedBy: req.user._id,
//     date: { $in: formattedDates }
//   });

//   if (existingLeaves.length > 0) {
//     const existingDates = existingLeaves.map(l => l.date).join(", ");
//     return res.status(400).json({
//       success: false,
//       message: `You have already applied for leave on: ${existingDates}`
//     });
//   }

//   const createdLeaves = [];

//   for (let d of formattedDates) {
//     if (LeaveType === "Casual Leave" && d <= todayFormatted) {
//       return res.status(400).json({
//         success: false,
//         message: `Casual leave date must be in the future: ${d}`
//       });
//     }
//      if (LeaveType === "Paid Leave" && d <= todayFormatted) {
//       return res.status(400).json({
//         success: false,
//         message: `Paid Leave date must be in the future: ${d}`
//       });
//     }

//     if (LeaveType === "Sick Leave" && d < todayFormatted) {
//       return res.status(400).json({
//         success: false,
//         message: `Sick leave date cannot be in the past: ${d}`
//       });
//     }
//      if (LeaveType === "Emergency Leave" && d < todayFormatted) {
//       return res.status(400).json({
//         success: false,
//         message: `Emergency Leave date cannot be in the past: ${d}`
//       });
//     }

//     const leave = await LeaveForm.create({
//       LeaveType,
//       date: d,
//       reason,
//       requestedBy: req.user._id,
//       deparment: departmentName || "Unknown",
//       document: req.documentUrl
//     });

//     createdLeaves.push(leave);
//   }

//   res.status(201).json({
//     success: true,
//     message: "Leave request submitted",
//     data: createdLeaves
//   });
// });
exports.createLeaveForm = asyncHandler(async (req, res) => {
  let { LeaveType, date, reason } = req.body;

  if (!LeaveType || !date || !reason) {
    return res.status(400).json({
      success: false,
      message: "All fields are required"
    });
  }

  // ✅ Convert to array
  const dates = Array.isArray(date) ? date : [date];
  const todayFormatted = new Date().toISOString().split("T")[0];

  const user = await User.findById(req.user._id);
  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found"
    });
  }

  let departmentName = null;
  if (user.departmentId) {
    const department = await Department.findById(user.departmentId);
    if (department) departmentName = department.DepartmentName;
  }

  // ✅ Format all dates and remove duplicates
  const formattedDates = [...new Set(dates.map(d => {
    const [year, month, day] = d.split("-");
    const y = year;
    const m = String(month).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    return `${y}-${m}-${dd}`;
  }))];
   // 🔥 ✅ LIMIT check → only 5 dates allowed
  if (formattedDates.length > 5) {
    return res.status(400).json({
      success: false,
      message: "You can only apply leave for a maximum of 5 days at once"
    });
  }


  // ✅ Check which dates already exist
  const existingLeaves = await LeaveForm.find({
    requestedBy: req.user._id,
    date: { $in: formattedDates }
  });

  // if (existingLeaves.length > 0) {
  //   const existingDates = existingLeaves.map(l => l.date).join(", ");
  //   return res.status(400).json({
  //     success: false,
  //     message: `You have already applied for leave on: ${existingDates}`
  //   });
  // }
   // 🔥 CHANGED: Filter overlapping dates only
  const overlappingDates = [];
  existingLeaves.forEach(leave => {
    // leave.date is array → filter only matching dates
    const matched = leave.date.filter(d => formattedDates.includes(d));
    overlappingDates.push(...matched);
  });

  if (overlappingDates.length > 0) {
    return res.status(400).json({
      success: false,
      message: `You have already applied for leave on: ${overlappingDates.join(", ")}`
    });
  }

  // 🔹 Validation for all dates together
  for (let d of formattedDates) {
    if (LeaveType === "Casual Leave" && d <= todayFormatted) {
      return res.status(400).json({
        success: false,
        message: `Casual leave date must be in the future: ${d}`
      });
    }
    if (LeaveType === "Paid Leave" && d <= todayFormatted) {
      return res.status(400).json({
        success: false,
        message: `Paid Leave date must be in the future: ${d}`
      });
    }
    if (LeaveType === "Sick Leave" && d < todayFormatted) {
      return res.status(400).json({
        success: false,
        message: `Sick leave date cannot be in the past: ${d}`
      });
    }
    if (LeaveType === "Emergency Leave" && d < todayFormatted) {
      return res.status(400).json({
        success: false,
        message: `Emergency Leave date cannot be in the past: ${d}`
      });
    }
  }

  // ✅ 🔥 Single LeaveForm create with multiple dates
  const leave = await LeaveForm.create({
    LeaveType,
    date: formattedDates,   // <<--- CHANGED: array instead of single date
    reason,
    requestedBy: req.user._id,
    deparment: departmentName || "Unknown",
    document: req.documentUrl
  });

  res.status(201).json({
    success: true,
    message: "Leave request submitted",
    data: leave   // <<--- returns single leave with array of dates
  });
});





// exports.createLeaveForm = asyncHandler(async (req, res) => {
//   let { LeaveType, date, reason } = req.body;

//   if (!LeaveType || !date || !reason) {
//     return res.status(400).json({
//       success: false,
//       message: "All fields are required"
//     });
//   }

//   // Make sure date is always an array
//   const dates = Array.isArray(date) ? date : [date];

//   const today = new Date();
//   const todayFormatted = today.toISOString().split("T")[0];

//   // Get user and department info
//   const user = await User.findById(req.user._id);
//   if (!user) {
//     return res.status(404).json({
//       success: false,
//       message: "User not found"
//     });
//   }

//   let departmentName = null;
//   if (user.departmentId) {
//     const department = await Department.findById(user.departmentId);
//     if (department) {
//       departmentName = department.DepartmentName;
//     }
//   }

//  const createdLeaves = [];
// const duplicateDates = [];

// for (let d of dates) {
//   const leaveDate = new Date(d);
//   if (isNaN(leaveDate.getTime())) {
//     return res.status(400).json({
//       success: false,
//       message: `Invalid date format: ${d}. Use YYYY-MM-DD`
//     });
//   }

//   const formattedDate = leaveDate.toISOString().split("T")[0];

//   // Validation rules
//   if (LeaveType === "Casual Leave" && formattedDate <= todayFormatted) {
//     return res.status(400).json({
//       success: false,
//       message: `Casual leave date must be in the future: ${formattedDate}`
//     });
//   }

//   if (LeaveType === "Sick Leave" && formattedDate < todayFormatted) {
//     return res.status(400).json({
//       success: false,
//       message: `Sick leave date cannot be in the past: ${formattedDate}`
//     });
//   }

//   // Check duplicates
//   const existingLeave = await LeaveForm.findOne({
//     requestedBy: req.user._id,
//     date: formattedDate
//   });

//   if (existingLeave) {
//     duplicateDates.push(formattedDate);
//     continue; // skip creating this date
//   }

//   // Create leave
//   const leave = await LeaveForm.create({
//     LeaveType,
//     date: formattedDate,
//     reason,
//     requestedBy: req.user._id,
//     deparment: departmentName || "Unknown",
//     document: req.documentUrl
//   });

//   createdLeaves.push(leave);
// }


//   res.status(201).json({
//     success: true,
//     message: "Leave request submitted",
//     data: createdLeaves
//   });
// });


// -----------------------------------------------------------------------------------------------------

// approve leave

// exports.approveLeave = asyncHandler(async (req, res) => {
//   const { id } = req.params; // LeaveForm document ID

//   // Only admin or manager can approve
//   if (!["admin", "manager"].includes(req.user.role)) {
//     return res.status(403).json({
//       success: false,
//       message: "You are not authorized to approve leave"
//     });
//   }

//   // Find leave request
//   const leave = await LeaveForm.findById(id);
//   if (!leave) {
//     return res.status(404).json({
//       success: false,
//       message: "Leave request not found"
//     });
//   }

//   // Already approved/rejected? Stop here
//   if (leave.status !== "pending") {
//     return res.status(400).json({
//       success: false,
//       message: `Leave request already ${leave.status}`
//     });
//   }

//   // Update status and approver details
//   leave.status = "approved";
//   leave.approvedBy = req.user._id;
//   leave.approvedAt = new Date();

//   await leave.save();

//   res.status(200).json({
//     success: true,
//     message: "Leave approved successfully",
//     data: leave
//   });
// });

// "date": ["2025-09-06", "2025-09-07", "2025-09-08"]

// helper function
const normalizeDate = (date) => {
  return new Date(new Date(date).setHours(0, 0, 0, 0));
};

// ✅ Approve Leave
// exports.approveLeave = asyncHandler(async (req, res) => {
//   const { id } = req.params;

//   if (!["admin", "manager"].includes(req.user.role)) {
//     return res.status(403).json({ success: false, message: "Not authorized" });
//   }

//   const leave = await LeaveForm.findById(id);
//   if (!leave) return res.status(404).json({ success: false, message: "Leave not found" });



//   if (leave.status !== "Pending") {
//     return res.status(400).json({ success: false, message: `Already ${leave.status}` });
//   }


//   // 4. Manager check -> only same department
//   if (req.user.role === "manager") {
//     const manager = await User.findById(req.user._id);
//     if (!manager)
//       return res
//         .status(404)
//         .json({ success: false, message: "Manager not found" });

//          const managerDept = await Department.findById(manager.departmentId);
//   if (!managerDept) {
//     return res.status(400).json({ success: false, message: "Manager department not found" });
//   }

//   if (leave.deparment !== managerDept.DepartmentName) {
//     return res.status(403).json({
//       success: false,
//       message: "Managers can only approve leaves within their own department",
//     });
//   }

//   }

//   leave.status = "Approved";
//   leave.approvedBy = req.user._id;
//   leave.approvedAt = new Date();
//   await leave.save();

//   // ✅ Attendance create as "On Leave"
//   const normalized = normalizeDate(leave.date);

//   try {
//     const attendance = await Attendance.create({
//       currentDoctorId: leave.requestedBy, // or leave.userId (based on schema)
//       date: normalized,
//       status: "Leave",
//     });


//   } catch (error) {
//     console.error("❌ Attendance Create Error:", error.message);
//   }

//   res.status(200).json({ success: true, message: "Leave approved", data: leave });
// });

// exports.approveLeave = asyncHandler(async (req, res) => {
//   const { id } = req.params;
//   const { approveDate } = req.body;
// console.log(approveDate);

//   if (!approveDate) {
//     return res.status(400).json({ success: false, message: "approveDate is required" });
//   }
//   // ✅ Only admin or manager can approve
//   if (!["admin", "manager"].includes(req.user.role)) {
//     return res.status(403).json({ success: false, message: "Not authorized" });
//   }

//   // ✅ Find leave
//   const leave = await LeaveForm.findById(id);
//   if (!leave) return res.status(404).json({ success: false, message: "Leave not found" });

//   // ✅ Already approved or rejected
//   if (leave.status !== "Pending") {
//     return res.status(400).json({ success: false, message: `Already ${leave.status}` });
//   }

//   // ✅ Manager department check
//   if (req.user.role === "manager") {
//     const manager = await User.findById(req.user._id);
//     if (!manager) return res.status(404).json({ success: false, message: "Manager not found" });

//     const managerDept = await Department.findById(manager.departmentId);
//     if (!managerDept) {
//       return res.status(400).json({ success: false, message: "Manager department not found" });
//     }

//     if (leave.deparment !== managerDept.DepartmentName) {
//       return res.status(403).json({
//         success: false,
//         message: "Managers can only approve leaves within their own department",
//       });
//     }
//   }


//   // ✅ Split into approved + rejected
//   const allDates = leave.date;
//   if (!allDates.includes(approveDate)) {
//     return res.status(400).json({ success: false, message: "This date not part of leave request" });
//   }

//   const newLeaveDocs = [];

//   for (let d of allDates) {
//     if (d === approveDate) {
//       // Approved
//       const approved = await LeaveForm.create({
//         LeaveType: leave.LeaveType,
//         date: [d],
//         reason: leave.reason,
//         requestedBy: leave.requestedBy,
//         deparment: leave.deparment,
//         status: "Approved",
//         approvedBy: req.user._id,
//         approvedAt: new Date(),
//       });

//       // Attendance create
//       await Attendance.create({
//         currentDoctorId: leave.requestedBy,
//         date: normalizeDate(d),
//         status: "Leave",
//       });

//       newLeaveDocs.push(approved);
//     } else {
//       // Rejected
//       const rejected = await LeaveForm.create({
//         LeaveType: leave.LeaveType,
//         date: [d],
//         reason: leave.reason,
//         requestedBy: leave.requestedBy,
//         deparment: leave.deparment,
//         status: "Rejected",
//         rejectedBy: req.user._id,
//         rejectedAt: new Date(),
//       });
//       newLeaveDocs.push(rejected);
//     }
//   }

//   // Delete the original multi-date leave request
//   await LeaveForm.findByIdAndDelete(id);


//   // ✅ Update user totalLeaves and TotalPoints
//   const user = await User.findById(leave.requestedBy);
//   if (user) {
//     const leaveDays = 1; // 1 day per leave document

//     // 🔹 Check if totalLeaves is already 0 or negative
//     const extraLeaves = Math.max(user.totalLeaves - leaveDays, 0) === 0 ? 1 : 0;

//     // 🔹 Deduct totalLeaves
//     user.totalLeaves = user.totalLeaves - leaveDays;

//     // 🔹 Deduct points only if user exceeded monthly leaves
//     if (user.totalLeaves < 0) {
//       user.TotalPoints = Math.max(user.TotalPoints - 20 * leaveDays, 0);
//     }

//     await user.save();
//   }



//   res.status(200).json({
//     success: true, message: `Leave approved for ${approveDate}`,
//     data: newLeaveDocs,
//   });
// });

exports.approveLeave = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { approveDates } = req.body; 
  console.log("approveDates:", approveDates);

  if (!approveDates || !Array.isArray(approveDates) || approveDates.length === 0) {
    return res.status(400).json({ success: false, message: "approveDates are required" });
  }

  // ✅ Only admin or manager can approve
  if (!["admin", "manager"].includes(req.user.role)) {
    return res.status(403).json({ success: false, message: "Not authorized" });
  }

  // ✅ Find leave
  const leave = await LeaveForm.findById(id);
  if (!leave) return res.status(404).json({ success: false, message: "Leave not found" });

  if (leave.status !== "Pending") {
    return res.status(400).json({ success: false, message: `Already ${leave.status}` });
  }

  // ✅ Manager department check
  if (req.user.role === "manager") {
    const manager = await User.findById(req.user._id);
    const managerDept = await Department.findById(manager.departmentId);
    if (!managerDept) {
      return res.status(400).json({ success: false, message: "Manager department not found" });
    }
    if (leave.deparment !== managerDept.DepartmentName) {
      return res.status(403).json({
        success: false,
        message: "Managers can only approve leaves within their own department",
      });
    }
  }

  // ✅ Split into approved + rejected
  const allDates = leave.date.map(d => d.toString()); // ensure string
  // 🔴 Validate: every approveDate must exist in leave.date
for (let ad of approveDates) {
  if (!allDates.includes(ad)) {
    return res.status(400).json({
      success: false,
      message: `Date ${ad} is not part of leave request`,
    });
  }
}

  const newLeaveDocs = [];

  for (let d of allDates) {
    if (approveDates.includes(d)) {
      // Approved
      const approved = await LeaveForm.create({
        LeaveType: leave.LeaveType,
        date: [d],
        reason: leave.reason,
        requestedBy: leave.requestedBy,
        deparment: leave.deparment,
        status: "Approved",
        approvedBy: req.user._id,
        approvedAt: new Date(),
      });

      await Attendance.create({
        currentDoctorId: leave.requestedBy,
        date: normalizeDate(d),
        status: "Leave",
      });

      newLeaveDocs.push(approved);
    } else {
      // Rejected
      const rejected = await LeaveForm.create({
        LeaveType: leave.LeaveType,
        date: [d],
        reason: leave.reason,
        requestedBy: leave.requestedBy,
        deparment: leave.deparment,
        status: "Rejected",
        rejectedBy: req.user._id,
        rejectedAt: new Date(),
      });
      newLeaveDocs.push(rejected);
    }
  }

  // Delete the original multi-date leave request
  await LeaveForm.findByIdAndDelete(id);

  // ✅ Update user leaves (for each approved day)
const user = await User.findById(leave.requestedBy);
if (user) {
  const leaveDays = approveDates.length;

  user.totalLeaves = user.totalLeaves - leaveDays;

  // 🔴 Allow points to go negative
  if (user.totalLeaves < 0) {
    const pointsDeducted = 20 * leaveDays;
    user.TotalPoints = user.TotalPoints - pointsDeducted;

     // 🟩 NEW — Save points deduction in PointsHistory
      await pointsHistory.create({
        userId: user._id,
        message: `Leave approved for ${approveDates.join(", ")} (${leaveDays} day${leaveDays > 1 ? "s" : ""}). ${user.totalLeaves < 0 ? `Points deducted for approved leave beyond allowance (${leaveDays} days)` : ""}`,
        usedPoints: -pointsDeducted,
         type: "deduct",
        from:"excessleave"
      });
  }

  await user.save();
}

  res.status(200).json({
    success: true,
    message: `Leave approved for ${approveDates.join(", ")}`,
    data: newLeaveDocs,
  });
});





// ✅ Reject Leave
exports.rejectLeave = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!["admin", "manager"].includes(req.user.role)) {
    return res.status(403).json({ success: false, message: "Not authorized" });
  }

  const leave = await LeaveForm.findById(id);
  if (!leave) return res.status(404).json({ success: false, message: "Leave not found" });



  if (leave.status !== "Pending") {
    return res.status(400).json({ success: false, message: `Already ${leave.status}` });
  }
  if (req.user.role === "manager") {
    const manager = await User.findById(req.user._id);
    const managerDept = await Department.findById(manager.departmentId);
    if (!managerDept) {
      return res.status(400).json({ success: false, message: "Manager department not found" });
    }
    if (leave.deparment !== managerDept.DepartmentName) {
      return res.status(403).json({
        success: false,
        message: "Managers can only reject leaves within their own department",
      });
    }

  }

  leave.status = "Rejected";
  leave.rejectedBy = req.user._id;
  leave.rejectedAt = new Date();
  await leave.save();

  // // ✅ Attendance create as "Absent"
  // const normalized = normalizeDate(leave.date);

  // try {
  //   const attendance = await Attendance.create({
  //     currentDoctorId: leave.requestedBy,
  //     date: normalized,
  //     status: "Absent",
  //   });


  // } catch (error) {
  //   console.error("❌ Attendance Create Error:", error.message);
  // }

  res.status(200).json({ success: true, message: "Your leave is rejected", data: leave });
});





// ---------------------------------------------------------------------------------------------------------
// getall levaves

// exports.getAllLeaves = asyncHandler(async (req, res) => {
//   const leaves = await LeaveForm.find()
//     .populate("requestedBy", "name email role")
//      .populate("approvedBy", "name email role")
//     .sort({ createdAt: -1 });

//   res.status(200).json({
//     success: true,
//     count: leaves.length,
//     data: leaves
//   });
// });



// for admin
// exports.getAllLeaves = asyncHandler(async (req, res) => {
//   let { page = 1, limit = 10 } = req.query;
//   page = parseInt(page);
//   limit = parseInt(limit);

//   const skip = (page - 1) * limit;

//   const leavesAggregation = await LeaveForm.aggregate([
//     {
//       $lookup: {
//         from: "users",
//         localField: "requestedBy",
//         foreignField: "_id",
//         as: "requestedBy",
//         pipeline: [
//           { $project: { userName: 1, email: 1, role: 1,totalLeaves:1,TotalPoints:1 } }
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
//     { $skip: skip },
//     { $limit: limit }
//   ]);

//   const totalLeaves = await LeaveForm.countDocuments();

//   res.status(200).json({
//     success: true,
//     page,
//     limit,
//     totalPages: Math.ceil(totalLeaves / limit),
//     totalLeaves,
//     data: leavesAggregation
//   });
// });
// exports.getAllLeaves = asyncHandler(async (req, res) => {
//   let { page = 1, limit = 10 } = req.query;
//   page = parseInt(page);
//   limit = parseInt(limit);

//   const skip = (page - 1) * limit;

//   const leavesAggregation = await LeaveForm.aggregate([
//     {
//       $match: {
//         status: "Pending"   // ✅ Only pending leaves
//       }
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
//     { $skip: skip },
//     { $limit: limit }
//   ]);

//   const totalLeaves = await LeaveForm.countDocuments({ status: "Pending" }); // ✅ count only pending

//   res.status(200).json({
//     success: true,
//     page,
//     limit,
//     totalPages: Math.ceil(totalLeaves / limit),
//     totalLeaves,
//     data: leavesAggregation
//   });
// });

// --------- today 
// fine
// exports.getAllLeaves = asyncHandler(async (req, res) => {
//   let { page = 1, limit = 10 } = req.query;

//   // 🔴 Convert string -> number
//   page = parseInt(page);
//   limit = parseInt(limit);

//   const skip = (page - 1) * limit;

//   const leavesAggregation = await LeaveForm.aggregate([
//     {
//       $match: {
//         status: "Pending"   // ✅ Only pending leaves
//       }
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
//   const totalLeaves = await LeaveForm.countDocuments({ status: "Pending" });

//   res.status(200).json({
//     success: true,
//     page,
//     limit,
//     totalPages: Math.ceil(totalLeaves / limit),  // 🔴 Total pages
//     totalLeaves,  // 🔴 Total items
//     data: leavesAggregation
//   });
// });
// with dep filte
// exports.getAllLeaves = asyncHandler(async (req, res) => {
//   let { page = 1, limit = 10 ,department} = req.query;

//   // 🔴 Convert string -> number
//   page = parseInt(page);
//   limit = parseInt(limit);

//   const skip = (page - 1) * limit;
//  // 🔴 Build filter
//  // 🔴 Build filter
// const filter = { status: "Pending" };
// if (department) {
//   filter.deparment = { $regex: new RegExp(department, "i") };  // 🔥 case-insensitive match
// }

//   const leavesAggregation = await LeaveForm.aggregate([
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
//   const totalLeaves = await LeaveForm.countDocuments({ status: "Pending" });

//   res.status(200).json({
//     success: true,
//     page,
//     limit,
//     totalPages: Math.ceil(totalLeaves / limit),  // 🔴 Total pages
//     totalLeaves,  // 🔴 Total items
//     data: leavesAggregation
//   });
// });

// with verify
// exports.getAllLeaves = asyncHandler(async (req, res) => {
//   let { month, year } = req.query;
//   const now = new Date();
//   const queryMonth = month ? parseInt(month) - 1 : now.getMonth();
//   const queryYear = year ? parseInt(year) : now.getFullYear();
//   const leaves = await LeaveForm.find();

//   const daysInMonth = new Date(queryYear, queryMonth + 1, 0).getDate();

//   // Initialize verify object for all days
//   const verify = {};
//   for (let i = 1; i <= daysInMonth; i++) {
//     verify[`day${i}`] = 0;
//   }

//   // Group leaves by day
//   const leavesByDay = {};
//   leaves.forEach((leave) => {
//     const createdDate = new Date(leave.createdAt);
//     if (createdDate.getMonth() !== queryMonth || createdDate.getFullYear() !== queryYear) return;
//     const day = createdDate.getDate();
//     if (!leavesByDay[day]) leavesByDay[day] = [];
//     leavesByDay[day].push(leave);
//   });

//   // Calculate verify only for past and current days
//   const lastDayToCheck = (queryMonth === now.getMonth() && queryYear === now.getFullYear()) ? now.getDate() : daysInMonth;

//   for (let day = 1; day <= lastDayToCheck; day++) {
//     const dayLeaves = leavesByDay[day];
//     if (!dayLeaves) continue;

//     let dayVerify = 0;
//     for (const leave of dayLeaves) {
//       if (leave.status === "Pending") {
//         dayVerify = 1; // Pending highest priority
//         break;
//       } else if (leave.status === "Approved" || leave.status === "Rejected") {
//         if (dayVerify < 2) dayVerify = 2; // upgrade if lower
//       }
//     }
//     verify[`day${day}`] = dayVerify;
//   }

//   res.status(200).json({
//     success: true,
//     month: queryMonth + 1,
//     year: queryYear,
//     verify,
//   });
// });


exports.getAllLeaves = asyncHandler(async (req, res) => {
  let { page = 1, limit = 10 ,department,month, year,date  } = req.query;

  // 🔴 Convert string -> number
  page = parseInt(page);
  limit = parseInt(limit);

  const skip = (page - 1) * limit;
 // 🔴 Build filter

const filter = { status: "Pending" };
// if (department) {
//   filter.deparment = { $regex: new RegExp(department, "i") };  // 🔥 case-insensitive match
// }
if (department) {
    // 🟢 FIX HERE
    const cleanedDepartment = department.replace(/['"]/g, "").trim();
    filter.department = { $regex: new RegExp(cleanedDepartment, "i") };
  }

  if (date) {
    const givenDate = new Date(date);
    const startOfDay = new Date(givenDate.setHours(0, 0, 0, 0));
    const endOfDay = new Date(givenDate.setHours(23, 59, 59, 999));

    filter.createdAt = { $gte: startOfDay, $lte: endOfDay }; // ✅ fetch only that date's leaves
  }


  const leavesAggregation = await LeaveForm.aggregate([
    {
      $match: filter   // 🔴 dynamic filter instead of hardcoded
    },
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
      $unwind: {
        path: "$requestedBy",
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $unwind: {
        path: "$approvedBy",
        preserveNullAndEmptyArrays: true
      }
    },
    { $sort: { createdAt: -1 } },
    { $skip: skip },     // 🔴 Skip based on page
    { $limit: limit }    // 🔴 Limit per page
  ]);

  // 🔴 Get count with same filter
  const totalLeaves = await LeaveForm.countDocuments({ status: "Pending" });

 
  const now = new Date();
  const queryMonth = month ? parseInt(month) - 1 : now.getMonth();
  const queryYear = year ? parseInt(year) : now.getFullYear();
  const leaves = await LeaveForm.find();

  const daysInMonth = new Date(queryYear, queryMonth + 1, 0).getDate();

  // Initialize verify object for all days
  const verify = {};
  for (let i = 1; i <= daysInMonth; i++) {
    verify[`day${i}`] = 0;
  }

  // Group leaves by day
  const leavesByDay = {};
  leaves.forEach((leave) => {
    const createdDate = new Date(leave.createdAt);
    if (createdDate.getMonth() !== queryMonth || createdDate.getFullYear() !== queryYear) return;
    const day = createdDate.getDate();
    if (!leavesByDay[day]) leavesByDay[day] = [];
    leavesByDay[day].push(leave);
  });

  // Calculate verify only for past and current days
  const lastDayToCheck = (queryMonth === now.getMonth() && queryYear === now.getFullYear()) ? now.getDate() : daysInMonth;

  for (let day = 1; day <= lastDayToCheck; day++) {
    const dayLeaves = leavesByDay[day];
    if (!dayLeaves) continue;

    let dayVerify = 0;
    for (const leave of dayLeaves) {
      if (leave.status === "Pending") {
        dayVerify = 1; // Pending highest priority
        break;
      } else if (leave.status === "Approved" || leave.status === "Rejected") {
        if (dayVerify < 2) dayVerify = 2; // upgrade if lower
      }
    }
    verify[`day${day}`] = dayVerify;
  }

  res.status(200).json({
    success: true,
    page,
    limit,
    totalPages: Math.ceil(totalLeaves / limit),  // 🔴 Total pages
    // totalLeaves,  // 🔴 Total items
    data: leavesAggregation,
     month: queryMonth + 1,
    year: queryYear,
    verify,
  });
});





// ----------------------------------------------









// for mobile

// exports.getAllLeavesMobile = asyncHandler(async (req, res) => {
//   try {
//     const leaves = await LeaveForm.find()
//       .populate("requestedBy", "name email role")
//       .populate("approvedBy", "name email role")
//       .sort({ createdAt: -1 });

//     res.status(200).json({
//       success: true,
//       count: leaves.length,
//       data: leaves,
//     });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// });


// exports.getAllLeavesMobile = asyncHandler(async (req, res) => {
//   try {
//     // If manager → restrict by department
//     if (req.user.role === "manager") {
//       if (!req.user.departmentId) {
//         return res.status(400).json({
//           success: false,
//           message: "Manager department not found",
//         });
//       }

//       // Manager's department ku mattum filter
//       const leaves = await LeaveForm.find()
//         .populate({
//           path: "requestedBy",
//           select: "userName email role departmentId",
//           match: { departmentId: req.user.departmentId },
//           populate: {
//             path: "departmentId",
//             select: "DepartmentName", // ✅ Get department name from Department collection
//           },
//         })
//         .populate({
//           path: "approvedBy",
//           select: "userName email role departmentId",
//           populate: {
//             path: "departmentId",
//             select: "DepartmentName",
//           },
//         })
//         .sort({ createdAt: -1 });

//       // filter nulls (other dept users)
//       const filteredLeaves = leaves.filter((l) => l.requestedBy !== null);

//       return res.status(200).json({
//         success: true,
//         count: filteredLeaves.length,
//         data: filteredLeaves,
//       });
//     }



//     res.status(200).json({
//       success: true,
//       count: leaves.length,
//       data: leaves,
//     });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// });




// final code

exports.getAllLeavesMobile = asyncHandler(async (req, res) => {
  try {
    let { page = 1, limit = 10, status } = req.query;
    page = parseInt(page);
    limit = parseInt(limit);

    // ✅ Only Manager allowed
    if (req.user.role !== "manager") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Only managers can view leaves.",
      });
    }

    // Manager ku same department users find pannu
    const deptUsers = await User.find({ departmentId: req.user.departmentId }).select("_id");

    // ✅ Query build
    let query = {
      requestedBy: { $in: deptUsers.map((u) => u._id) },
    };

    if (status) {
      query.status = status; // ✅ direct status filter
    }

    // Leaves fetch
    let leaves = await LeaveForm.find(query)
      .populate({
        path: "requestedBy",
        select: "userName email role departmentId ",
        populate: {
          path: "departmentId",
          select: "DepartmentName",
        },
      })
      .populate({
        path: "approvedBy",
        select: "userName email role departmentId",
        populate: {
          path: "departmentId",
          select: "DepartmentName",
        },
      })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    // ✅ Total count with filter
    const total = await LeaveForm.countDocuments(query);

    res.status(200).json({
      success: true,
      totalcount: leaves.length,
      total: total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      data: leaves, // ✅ direct leaves data return
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});











// GET LEAVE REQUEST BY ID
exports.getLeaveById = asyncHandler(async (req, res) => {
  const leave = await LeaveForm.findById(req.params.id)
    .populate("requestedBy", "name email role totalLeave")
    .populate("approvedBy", "name email role");

  if (!leave) {
    return res.status(404).json({
      success: false,
      message: "Leave request not found"
    });
  }

  res.status(200).json({
    success: true,
    data: leave
  });
});





// controllers/leaveFormController.js
// exports.deleteLeave = asyncHandler(async (req, res) => {
//   const { id } = req.params;

//   const leave = await LeaveForm.findById(id);
//   if (!leave) {
//     return res.status(404).json({ success: false, message: "Leave request not found" });
//   }

//   await leave.deleteOne();

//   res.status(200).json({
//     success: true,
//     message: "Leave request deleted successfully"
//   });
// });


exports.deleteLeave = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const leave = await LeaveForm.findByIdAndDelete(id);

  if (!leave) {
    return res.status(404).json({
      success: false,
      message: "Leave request not found"
    });
  }

  res.status(200).json({
    success: true,
    message: "Leave request deleted successfully",
    data: leave
  });
});




// GET leave status by userId
exports.getLeaveStatusByUserId = asyncHandler(async (req, res) => {
  const userId = req.user?._id;

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized - User not logged in"
    });
  }

  // 🔥 Direct LeaveForm table la check pannrom
  const leaveStatus = await LeaveForm.find({ requestedBy: userId })
    .select("LeaveType date reason deparment status")
    .sort({ date: -1 }); // optional → latest leave first

  res.status(200).json({
    success: true,
    data: leaveStatus
  });
});


// exports.getRecentActivities = asyncHandler(async (req, res) => {
//   try {
//     const leaves = await LeaveForm.aggregate([
//       {
//         $match: {
//           status: { $in: ["Approved", "Rejected"] }
//         }
//       },

//       {
//         $lookup: {
//           from: "users",
//           localField: "requestedBy",
//           foreignField: "_id",
//           as: "requestedBy"
//         }
//       },
//       { $unwind: "$requestedBy" },

//       // ✅ Time difference in ms
//       {
//         $addFields: {
//           diffMs: { $subtract: [new Date(), "$updatedAt"] }
//         }
//       },
//       // ✅ Breakdown into days, hours, minutes, seconds
//       {
//         $addFields: {
//           diffSeconds: { $floor: { $divide: ["$diffMs", 1000] } },
//           diffMinutes: { $floor: { $divide: ["$diffMs", 1000 * 60] } },
//           diffHours: { $floor: { $divide: ["$diffMs", 1000 * 60 * 60] } },
//           diffDays: { $floor: { $divide: ["$diffMs", 1000 * 60 * 60 * 24] } }
//         }
//       },
//       // ✅ Build human-readable timeAgo
//       {
//         $addFields: {
//           timeAgo: {
//             $cond: [
//               { $lt: ["$diffSeconds", 60] },
//               { $concat: [{ $toString: "$diffSeconds" }, " seconds ago"] },
//               {
//                 $cond: [
//                   { $lt: ["$diffMinutes", 60] },
//                   { $concat: [{ $toString: "$diffMinutes" }, " minutes ago"] },
//                   {
//                     $cond: [
//                       { $lt: ["$diffHours", 24] },
//                       {
//                         $concat: [
//                           { $toString: "$diffHours" }, " hours ",
//                           { $toString: { $mod: ["$diffMinutes", 60] } }, " minutes ago"
//                         ]
//                       },
//                       {
//                         $concat: [
//                           { $toString: "$diffDays" }, " days ",
//                           { $toString: { $mod: ["$diffHours", 24] } }, " hours ",
//                           { $toString: { $mod: ["$diffMinutes", 60] } }, " minutes ago"
//                         ]
//                       }
//                     ]
//                   }
//                 ]
//               }
//             ]
//           }
//         }
//       },
//       {
//         $project: {
//           LeaveType: 1,
//           date: 1,
//           reason: 1,
//           status: 1,
//           createdAt: 1,
//           updatedAt: 1,
//           timeAgo: 1,
//           "requestedBy._id": 1,
//           "requestedBy.userName": 1,
//           "requestedBy.email": 1
//         }
//       },
//       { $sort: { updatedAt: -1 } }
//     ]);

//     res.status(200).json({
//       success: true,
//       data: leaves
//     });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// });

exports.getRecentActivities = asyncHandler(async (req, res) => {
  try {
    let { page = 1, limit = 10 } = req.query;
    page = parseInt(page);
    limit = parseInt(limit);

    const skip = (page - 1) * limit;

    const leaves = await LeaveForm.aggregate([
      {
        $match: {
          status: { $in: ["Approved", "Rejected"] }
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "requestedBy",
          foreignField: "_id",
          as: "requestedBy"
        }
      },
      { $unwind: "$requestedBy" },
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
          LeaveType: 1,
          date: 1,
          reason: 1,
          status: 1,
          createdAt: 1,
          updatedAt: 1,
          timeAgo: 1,
          "requestedBy._id": 1,
          "requestedBy.userName": 1,
          "requestedBy.email": 1
        }
      },
      { $sort: { updatedAt: -1 } },
      { $skip: skip },     // 🔴 Pagination Skip
      { $limit: limit }    // 🔴 Pagination Limit
    ]);

    // 🔴 Count total activities
    const totalActivities = await LeaveForm.countDocuments({
      status: { $in: ["Approved", "Rejected"] }
    });

    res.status(200).json({
      success: true,
      page,
      limit,
      totalPages: Math.ceil(totalActivities / limit),
      totalActivities,
      data: leaves
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});





