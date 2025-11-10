const masterCheckup = require("../models/masterCheckupmodel");
const CaseReferral = require("../models/caseReferralModel");
const User = require("../models/userModels");
const Department = require("../models/departmentModel");

// ✅ Create a new master checkup record


const createMasterCheckup = async (req, res) => {
  try {
    const { patientName, patientAge, patientGender, patientPhone, lab, ReferencePhone } = req.body;

    // Validation (basic)
    if (!patientName || !patientAge || !patientGender || !patientPhone || !lab) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }
    // ✅ 1. Check referral user exists
    const user = await User.findOne({ phoneNo: ReferencePhone });
    if (!user) {
      return res.status(404).json({ message: `Sorry, no user found` });
    }

    // ✅ 2. Check patientPhone already has an open referral
    const existingReferral = await CaseReferral.findOne({ patientPhone })
      .sort({ createdAt: -1 }); // get latest referral for that patient

    if (existingReferral && !["complete", "close"].includes(existingReferral.status.toLowerCase())) {
      return res.status(400).json({
        message: `Patient already has an active referral with status '${existingReferral.status}'.`
      });
    }
    // ✅ Get user with departmentId
    const users = await User.findById(req.user._id);
    if (!users) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    // ✅ Fetch department name using departmentId
    let departmentName = null;
    if (users.departmentId) {
      const department = await Department.findById(users.departmentId);
      if (department) {
        departmentName = department._id,
          checkDeparment = department.DepartmentName;
      }
    }

    // Create new document
    const newCheckup = await masterCheckup.create({
      patientName,
      patientAge,
      patientGender,
      patientPhone,
      lab,
      ReferencePhone,
      requestedBy: req.user._id,
      deparment: departmentName,
      checkDeparment,
    });

    res.status(201).json({
      success: true,
      message: "Master checkup created successfully",
      data: newCheckup,
    });
  } catch (error) {
    console.error("Error creating master checkup:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

// const getAllMasterCheckups = async (req, res) => {
//   try {
//     let filter = {};

//     if (req.query.status === "all") {
//       // all → only approved & rejected
//       filter.status = { $in: ["approved", "rejected"] };
//     } else {
//       // default → pending
//       filter.status = "pending";
//     }

//     // ✅ Get page & limit from query (defaults)
//     let { page = 1, limit = 10 } = req.query;
//     page = parseInt(page);
//     limit = parseInt(limit);

//     const skip = (page - 1) * limit;

//     // ✅ Fetch with pagination
//     const checkups = await masterCheckup
//       .find(filter)
//       .sort({ createdAt: -1 })
//       .skip(skip)
//       .limit(limit);

//     // ✅ Get total count for pagination info
//     const total = await masterCheckup.countDocuments(filter);

//     res.status(200).json({
//       success: true,
//       count: checkups.length,
//       page,
//       totalPages: Math.ceil(total / limit),
//       totalRecords: total,
//       data: checkups,
//     });
//   } catch (error) {
//     console.error("Error fetching master checkups:", error);
//     res.status(500).json({
//       success: false,
//       message: "Server error",
//       error: error.message,
//     });
//   }
// };

const getAllMasterCheckups = async (req, res) => {
  try {
    const { status, search, date, page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page);
    const pageLimit = parseInt(limit);
    const skip = (pageNum - 1) * pageLimit;

    const matchStage = {};

    // ✅ Status filter
    if (status === "all") {
      matchStage.status = { $in: ["approved", "rejected"] };
    } else if (status === "pending") {
      matchStage.status = "pending";
    } else if (status === "approved") {
      matchStage.status = "approved";
    } else if (status === "rejected") {
      matchStage.status = "rejected";
    }

    // ✅ Search filter
    if (search) {
      const searchRegex = new RegExp(search, "i");
      matchStage.$or = [
        { patientName: searchRegex },
        { lab: searchRegex },
        { patientGender: searchRegex },
        { patientPhone: searchRegex },
      ];
    }

    // ✅ Date filter
    if (date) {
      const inputDate = new Date(date);
      if (!isNaN(inputDate)) {
        const startOfDay = new Date(inputDate.setHours(0, 0, 0, 0));
        const endOfDay = new Date(inputDate.setHours(23, 59, 59, 999));

        if (status === "all") {
          matchStage.$or = [
            { approvedAt: { $gte: startOfDay, $lte: endOfDay } },
            { rejectedAt: { $gte: startOfDay, $lte: endOfDay } },
          ];
        } else if (status === "approved") {
          matchStage.approvedAt = { $gte: startOfDay, $lte: endOfDay };
        } else if (status === "rejected") {
          matchStage.rejectedAt = { $gte: startOfDay, $lte: endOfDay };
        }
      }
    }

    // ✅ Aggregation pipeline
    const pipeline = [
      { $match: matchStage },            // status + search + date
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
          let: { refPhone: "$ReferencePhone" },
          pipeline: [
            { $match: { $expr: { $eq: [{ $toString: "$phoneNo" }, "$$refPhone"] } } },
            { $project: { userName: 1, phoneNo: 1 } }
          ],
          as: "referredUser"
        }
      },
      { $sort: { createdAt: -1 } },
      { $skip: skip },
      { $limit: pageLimit }
    ];


    // 🔹 Fetch data
    const checkups = await masterCheckup.aggregate(pipeline);

    // 🔹 Get total count
    const totalAgg = await masterCheckup.aggregate([{ $match: matchStage }, { $count: "total" }]);
    const total = totalAgg[0]?.total || 0;

    res.status(200).json({
      success: true,
      count: checkups.length,
      page: pageNum,
      totalPages: Math.ceil(total / pageLimit),
      totalRecords: total,
      data: checkups,
    });
  } catch (error) {
    console.error("Error fetching master checkups:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};


// const getAllMasterCheckups = async (req, res) => {
//   try {
//     let filter = {};

//     // ✅ Status filter
//     if (req.query.status === "all") {
//       filter.status = { $in: ["approved", "rejected"] };
//     } else {
//       filter.status = "pending";
//     }

//     // ✅ Search filter
//     if (req.query.search) {
//       const searchRegex = new RegExp(req.query.search, "i"); // case-insensitive
//       filter.$or = [
//         { patientName: searchRegex },
//         { lab: searchRegex },
//         { patientGender: searchRegex },
//         { patientPhone: searchRegex },
//       ];
//     }

//     // ✅ Date filter based on status
//     if (req.query.date) {
//       const inputDate = new Date(req.query.date);
//       if (!isNaN(inputDate)) {
//         const startOfDay = new Date(inputDate.setHours(0, 0, 0, 0));
//         const endOfDay = new Date(inputDate.setHours(23, 59, 59, 999));

//         if (req.query.status === "all") {
//           // approved + rejected
//           filter.$or = [
//             { approvedAt: { $gte: startOfDay, $lte: endOfDay } },
//             { rejectedAt: { $gte: startOfDay, $lte: endOfDay } },
//           ];
//         } else if (req.query.status === "pending") {
//           // pending → skip date filter (or can use createdAt if needed)
//         } else if (req.query.status === "approved") {
//           filter.approvedAt = { $gte: startOfDay, $lte: endOfDay };
//         } else if (req.query.status === "rejected") {
//           filter.rejectedAt = { $gte: startOfDay, $lte: endOfDay };
//         }
//       }
//     }

//     // ✅ Pagination
//     let { page = 1, limit = 10 } = req.query;
//     page = parseInt(page);
//     limit = parseInt(limit);

//     const skip = (page - 1) * limit;

//     // ✅ Fetch with filter + pagination
//     const checkups = await masterCheckup
//       .find(filter)
//       .sort({ createdAt: -1 })
//       .skip(skip)
//       .limit(limit);

//     // ✅ Count total
//     const total = await masterCheckup.countDocuments(filter);

//     res.status(200).json({
//       success: true,
//       count: checkups.length,
//       page,
//       totalPages: Math.ceil(total / limit),
//       totalRecords: total,
//       data: checkups,
//     });
//   } catch (error) {
//     console.error("Error fetching master checkups:", error);
//     res.status(500).json({
//       success: false,
//       message: "Server error",
//       error: error.message,
//     });
//   }
// };


const approveMasterCheckup = async (req, res) => {
  try {
    // ✅ Role check
    if (!["admin", "manager"].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to approve",
      });
    }

    const checkup = await masterCheckup.findById(req.params.id);
    if (!checkup) {
      return res.status(404).json({ success: false, message: "Not found" });
    }
    // Only allow if status is Pending
    if (checkup.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: `Cannot approve, already ${checkup.status}`,
      });
    }
    
    
      // ✅ Manager department check
      if (req.user.role === "manager") {
        const manager = await User.findById(req.user._id);
        const managerDept = await Department.findById(manager.departmentId);
        if (!managerDept) {
          return res.status(400).json({ success: false, message: "Manager department not found" });
        }
        if (checkup.checkDeparment !== managerDept.DepartmentName) {
          return res.status(403).json({
            success: false,
            message: "Managers can only approve master checkup within their own department",
          });
        }
      }
    
    checkup.status = "approved";
    checkup.approvedBy = req.user._id; // login user id
    checkup.approvedAt = new Date();

    await checkup.save();

    res.status(200).json({ success: true, data: checkup });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const rejectMasterCheckup = async (req, res) => {
  try {
    // ✅ Role check
    if (!["admin", "manager"].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to reject",
      });
    }

    const checkup = await masterCheckup.findById(req.params.id);
    if (!checkup) {
      return res.status(404).json({ success: false, message: "Not found" });
    }
    // Only allow if status is Pending
    if (checkup.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: `Cannot rject, already ${checkup.status}`,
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

    if (checkup.checkDeparment !== managerDept.DepartmentName) {
      return res.status(403).json({
        success: false,
        message:
          "Managers can only reject master cehckup within their own department",
      });
    }
  }

    checkup.status = "rejected";
    checkup.rejectedBy = req.user._id; // login user id
    checkup.rejectedAt = new Date();

    await checkup.save();

    res.status(200).json({ success: true, data: checkup });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


const getMasterCheckupById = async (req, res) => {
  try {
    const { id } = req.params;
    const checkup = await masterCheckup.findById(id);

    if (!checkup) {
      return res.status(404).json({
        success: false,
        message: "Master checkup not found",
      });
    }

    res.status(200).json({
      success: true,
      data: checkup,
    });
  } catch (error) {
    console.error("Error fetching master checkup by ID:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

const deleteMasterCheckupById = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedCheckup = await masterCheckup.findByIdAndDelete(id);

    if (!deletedCheckup) {
      return res.status(404).json({
        success: false,
        message: "Master checkup not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Master checkup deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting master checkup:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

module.exports = {
  createMasterCheckup,
  getAllMasterCheckups,
  getMasterCheckupById,
  deleteMasterCheckupById,
  approveMasterCheckup,
  rejectMasterCheckup
};
