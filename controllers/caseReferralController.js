const mongoose = require("mongoose");
const CaseReferral = require("../models/caseReferralModel");
const DepartmentCountModel = require("../models/departmentCountModel");
const User = require("../models/userModels");
const C2C = require("../models/C2CModel");
const Pipeline = require("../models/pipelineModel");
const pointsHistory  = require("../models/PointsHistoryModel");
const calculatePoints = require("../utils/calculatePoints");
const Attendance = require("../models/attendanceModel");
const CheckInOut = require("../models/checkIncheckOutModel");
const asyncHandler = require("../utils/asyncHandler");
const Notification = require("../models/notificationModel");
const OneSignalService = require("../utils/commonFunction");

const { getWeekRange } = require("../utils/getWeekRange");
// creatrefreal
// const createReferral = async (req, res) => {
//   try {
//     const { ReferencePhone, Forum } = req.body;

//     if (!ReferencePhone) {
//       return res.status(400).json({ message: "Referral phone number is required" });
//     }

//     // Check user exists
//     const user = await User.findOne({ phoneNo: ReferencePhone });
//     if (!user) {
//       return res.status(404).json({ message: `Sorry, we couldn't find a referral phone number` });
//     }

//     // 🧠 If Forum or ForumReferredBY is given, set ifForum = true
//     if (Forum) {
//       req.body.ifForum = true;
//     } else {
//       req.body.ifForum = false;
//     }

//     const referral = await CaseReferral.create(req.body);

//     res.status(201).json({ message: "Referral created", data: referral });
//   } catch (err) {
//     res.status(400).json({ message: "Failed to create", error: err.message });
//   }
// };

// const createReferral = async (req, res) => {
//   try {
//     const { ReferencePhone, Forum } = req.body;

//     if (!ReferencePhone) {
//       return res.status(400).json({ message: "Referral phone number is required" });
//     }

//     // Check user exists
//     const user = await User.findOne({ phoneNo: ReferencePhone });
//     if (!user) {
//       return res.status(404).json({ message: `Sorry,  couldn't find a referral phone number` });
//     }


//     req.body.ifForum = !!Forum;


//     const referral = await CaseReferral.create(req.body);


//     const now = new Date();
//     const formattedDate = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;

//     await Pipeline.create({
//       Date: formattedDate,
//       Notes: referral.notes || "",
//       departmentId: referral.departmentId,
//       patientId: referral._id,
//       currentDoctorId: referral.currentDoctorId
//     });

//     res.status(201).json({
//       message: "Referral created and pipeline updated",
//       data: referral
//     });

//   } catch (err) {
//     console.error("Error creating referral:", err);
//     res.status(400).json({ message: "Failed to create", error: err.message });
//   }
// };

const createReferral = async (req, res) => {
  try {
    const { ReferencePhone, Forum, patientPhone ,currentDoctorId} = req.body;

    if (!ReferencePhone) {
      return res.status(400).json({ message: "Referral phone number is required" });
    }
    

    if (!patientPhone) {
      return res.status(400).json({ message: "Patient phone number is required" });
    }


    // ✅ 1. Check referral user exists
    const user = await User.findOne({ phoneNo: ReferencePhone });
    if (!user) {
      return res.status(404).json({ message: `Sorry, no user found` });
    }
    req.body.createdBy = user._id;
    
 // 🚫 SELF REFERRAL CHECK
    if (currentDoctorId && user._id.toString() === currentDoctorId.toString()) {
      return res.status(400).json({
        message: "You cannot refer a patient to yourself.",
      });
    }
    // ✅ 2. Check patientPhone already has an open referral
    const existingReferral = await CaseReferral.findOne({ patientPhone })
      .sort({ createdAt: -1 }); // get latest referral for that patient

    if (existingReferral && !["complete", "close"].includes(existingReferral.status.toLowerCase())) {
      return res.status(400).json({
        message: `Patient already has an active referral with status '${existingReferral.status}'.`
      });
    }

    // Increment totalReferals (add to previous)
    await User.findByIdAndUpdate(
      user._id,
      { $inc: { totalReferals: 1 } },
      { new: true }
    );

    req.body.ifForum = !!Forum;

    const referral = await CaseReferral.create(req.body);

    const now = new Date();
    const formattedDate = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;

    await Pipeline.create({
      Date: formattedDate,
      Notes: referral.notes || "",
      departmentId: referral.departmentId,
      patientId: referral._id,
      currentDoctorId: referral.currentDoctorId
    });
        await DepartmentCountModel.findOneAndUpdate(
      { departmentId:referral.departmentId },
      {
        $inc: { DeparmentCount: 1 }, 
      },
      {
        new: true,
        upsert: true, 
        setDefaultsOnInsert: true,
      }
    );

    
// 7. Push Notification Logic
const doctorId = referral.currentDoctorId;
if (doctorId) {
  const prevName = referral.previousDoctorId 
    ? (await User.findById(referral.previousDoctorId))?.userName 
    : "Unknown Doctor";
const user = await User.findById(doctorId);
if (!user.onesignalPlayerId) {
  console.warn(`⚠️ User ${doctorId} has no registered device. Notification may not deliver.`);
}

  const message = `You have a new patient referral from Dr. ${prevName}`;
  const heading = "🩺 New Referral Assigned";
  const data = { type: "referral", referralId: referral._id.toString() };

  // ✅ Send notification using user tag only
  try {
    const sendRes = await OneSignalService.sendToUsers(doctorId.toString(), message, heading, data);
    console.log("📩 sendToUsers Response:", sendRes);
  } catch (err) {
    console.error("❌ Notification sending failed:", err.message);
  }

  // ✅ Always save notification in DB
  await Notification.create({
    title: heading,
    body: message,
    userId: doctorId,
    
  });
}



    res.status(201).json({
      message: "Referral created, pipeline updated, and totalReferals incremented",
      data: referral
    });

  } catch (err) {
    console.error("Error creating referral:", err);
    res.status(400).json({ message: "Failed to create", error: err.message });
  }
};

// ----------------------------------------------------
const validationRefrral = async (req, res) => {
  try {
    const { ReferencePhone, patientPhone } = req.body;

   if (!ReferencePhone) {
  return res.status(400).json({ message: "Referral phone number is required" });
}
if (!/^[0-9]{10}$/.test(ReferencePhone)) {
  return res.status(400).json({ message: "Referral phone number must be exactly 10 digits" });
}

if (!patientPhone) {
  return res.status(400).json({ message: "Patient phone number is required" });
}
if (!/^[0-9]{10}$/.test(patientPhone)) {
  return res.status(400).json({ message: "Patient phone number must be exactly 10 digits" });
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

    res.status(201).json({
      message: "Validation Success",

    });

  } catch (err) {
    console.error("Error creating referral:", err);
    res.status(400).json({ message: "Failed to create", error: err.message });
  }
};

// ------------------------------------------------

// getallrefreal
// const getAllReferrals = asyncHandler(async (req, res, next) => {
//   try {
//     let { search, page = 1, limit = 10 } = req.query;
//     page = parseInt(page);
//     limit = parseInt(limit);

//     const matchStage = {};

//    if (search) {
//   matchStage.$or = [
//     { "doctor.userName": { $regex: search, $options: "i" } },  // doctor name
//     { "doctor.phoneNo": { $regex: search, $options: "i" } },   // doctor phone
//     { "patient.patientName": { $regex: search, $options: "i" } }, // lookup patient
//     { "patient.patientPhone": { $regex: search, $options: "i" } }, // lookup phone
//     { "patientName": { $regex: search, $options: "i" } },   // direct patientName in referral
//     { "patientPhone": { $regex: search, $options: "i" } },  // direct patientPhone in referral
//   ];
// }


//     const pipeline = [
//       // lookup doctor
//       {
//         $lookup: {
//           from: "users",
//           localField: "doctorId",
//           foreignField: "_id",
//           as: "doctor"
//         }
//       },
//       { $unwind: { path: "$doctor", preserveNullAndEmptyArrays: true } },

//       // lookup patient
//       {
//         $lookup: {
//           from: "patients",
//           localField: "patientId",
//           foreignField: "_id",
//           as: "patient"
//         }
//       },
//       { $unwind: { path: "$patient", preserveNullAndEmptyArrays: true } },

//       // apply search if provided
//       { $match: matchStage },

//       // pagination
//       {
//         $facet: {
//           metadata: [
//             { $count: "total" },
//             { $addFields: { page, limit } }
//           ],
//           data: [
//             { $skip: (page - 1) * limit },
//             { $limit: limit }
//           ]
//         }
//       }
//     ];

//     const result = await CaseReferral.aggregate(pipeline);

//     const metadata = result[0]?.metadata[0] || { total: 0, page, limit };
//     const data = result[0]?.data || [];

//     res.status(200).json({
//       success: true,
//       total: metadata.total,
//       page: metadata.page,
//       limit: metadata.limit,
//       totalPages: Math.ceil(metadata.total / metadata.limit),
//       referrals: data
//     });
//   } catch (error) {
//     console.error("Error fetching referrals:", error);
//     res.status(500).json({
//       success: false,
//       message: "Error fetching referrals",
//       error: error.message
//     });
//   }
// });

const getAllReferrals = asyncHandler(async (req, res, next) => {
  try {
    let { search, status, Forum, page = 1, limit = 10 } = req.query;
    page = parseInt(page);
    limit = parseInt(limit);

    const matchStage = {};

    if (search) {
      matchStage.$or = [
        { "doctor.userName": { $regex: search, $options: "i" } },
        { "doctor.phoneNo": { $regex: search, $options: "i" } },
        { "patient.patientName": { $regex: search, $options: "i" } },
        { "patient.patientPhone": { $regex: search, $options: "i" } },
        { "patientName": { $regex: search, $options: "i" } },
        { "patientPhone": { $regex: search, $options: "i" } },
      ];
    }

    // ✅ Status filter (from CaseReferral collection itself)
    if (status) {
      matchStage.status = status;
      // If multiple statuses possible => { $in: status.split(",") }
    }


    // ✅ Forum filter
    if (Forum) {
      matchStage.Forum = { $regex: Forum, $options: "i" };
      // case-insensitive match
    }

    const pipeline = [
      // lookup doctor
      {
        $lookup: {
          from: "users",
          localField: "doctorId",
          foreignField: "_id",
          as: "doctor"
        }
      },
      { $unwind: { path: "$doctor", preserveNullAndEmptyArrays: true } },

      // lookup patient
      {
        $lookup: {
          from: "patients",
          localField: "patientId",
          foreignField: "_id",
          as: "patient"
        }
      },
      { $unwind: { path: "$patient", preserveNullAndEmptyArrays: true } },
      {
  $lookup: {
    from: "users",
    let: { refPhone: "$ReferencePhone" },
    pipeline: [
      {
        $match: {
          $expr: { $eq: ["$phoneNo", "$$refPhone"] } // string === string
        }
      },
      {
        $project: {
          _id: 1,
          userName: 1,
          phoneNo: 1,
          role: 1
        }
      }
    ],
    as: "referredUser"
  }
}
,

      // apply search if provided
      { $match: matchStage },
      { $sort: { createdAt: -1 } },
      // pagination
      {
        $facet: {
          metadata: [
            { $count: "total" },
            { $addFields: { page, limit } }
          ],
          data: [
            { $skip: (page - 1) * limit },
            { $limit: limit }
          ]
        }
      }
    ];

    const result = await CaseReferral.aggregate(pipeline);

    const metadata = result[0]?.metadata[0] || { total: 0, page, limit };
    const data = result[0]?.data || [];

    res.status(200).json({
      success: true,
      total: metadata.total,
      page: metadata.page,
      limit: metadata.limit,
      totalPages: Math.ceil(metadata.total / metadata.limit),
      referrals: data
    });
  } catch (error) {
    console.error("Error fetching referrals:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching referrals",
      error: error.message
    });
  }
});

// ------------------------------------------------------
// get all refreal using current dr id 
// const getAllReferralsCurrentId = async (req, res) => {
//   try {
//     const { currentDoctorId } = req.params;

//     if (!currentDoctorId) {
//       return res.status(400).json({ message: "currentDoctorId param is required" });
//     }

//     const referrals = await CaseReferral.aggregate([
//       {
//         $match: {
//           currentDoctorId: new mongoose.Types.ObjectId(currentDoctorId)
//         }
//       },
//       {
//         $lookup: {
//           from: "users",
//           localField: "currentDoctorId",
//           foreignField: "_id",
//           as: "currentDoctor"
//         }
//       },
//       {
//         $unwind: {
//           path: "$currentDoctor",
//           preserveNullAndEmptyArrays: true
//         }
//       },
//         {
//         $project: {
//           "currentDoctor.password": 0

//         }
//       }
//     ]);

//     res.status(200).json({ data: referrals });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Error fetching referrals", error: err.message });
//   }
// };

const getAllReferralsCurrentId = async (req, res) => {
  try {
    const { currentDoctorId } = req.params;

    if (!currentDoctorId) {
      return res.status(400).json({ message: "currentDoctorId param is required" });
    }

    const referrals = await CaseReferral.aggregate([
      {
        $match: {
          currentDoctorId: new mongoose.Types.ObjectId(currentDoctorId),
          status: { $eq: "pending" }
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "currentDoctorId",
          foreignField: "_id",
          as: "currentDoctor"
        }
      },
      {
        $unwind: {
          path: "$currentDoctor",
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $project: {
          "currentDoctor.password": 0
        }
      }
    ]);

    res.status(200).json({ data: referrals });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching referrals", error: err.message });
  }
};
 


// --------------------------------------------
// get refreals by current dr id with refrealview false
// const getAllReferralsCurrentIdWithRefferalView = async (req, res) => {
//   try {
//     const { currentDoctorId } = req.params;

//     if (!currentDoctorId) {
//       return res.status(400).json({ message: "currentDoctorId param is required" });
//     }

//     const referrals = await CaseReferral.aggregate([
//       // 1️⃣ Match doctor and referralView false
//       {
//         $match: {
//           currentDoctorId: new mongoose.Types.ObjectId(currentDoctorId),
//           referalView: false
//         }
//       },

//       // 2️⃣ Join with patient collection
//       {
//         $lookup: {
//           from: "patients", // <-- replace with your actual patient collection name
//           localField: "patientId", // field in CaseReferral
//           foreignField: "_id", // field in patient collection
//           as: "patient"
//         }
//       },
//       {
//         $unwind: {
//           path: "$patient",
//           preserveNullAndEmptyArrays: true
//         }
//       },

//       // 3️⃣ Join with user (doctor) collection if you still want doctor info
//       {
//         $lookup: {
//           from: "users",
//           localField: "currentDoctorId",
//           foreignField: "_id",
//           as: "currentDoctor"
//         }
//       },
//       {
//         $unwind: {
//           path: "$currentDoctor",
//           preserveNullAndEmptyArrays: true
//         }
//       }
//     ]);

//     res.status(200).json({ data: referrals });

//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Error fetching referrals", error: err.message });
//   }
// };

function formatDate(d) {
  return new Date(d).toISOString().split("T")[0]; // YYYY-MM-DD in UTC
}
function formatDuration(ms) {
  const totalMinutes = Math.floor(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}:${minutes.toString().padStart(2, "0")} hrs`;
}

// const getAllReferralsCurrentIdWithRefferalView = async (req, res) => {
//   try {
//     const { currentDoctorId } = req.params;

//     if (!currentDoctorId) {
//       return res.status(400).json({ message: "currentDoctorId param is required" });
//     }

//     const referrals = await CaseReferral.aggregate([
//       // 1️⃣ Match doctor and referralView false
//       {
//         $match: {
//           currentDoctorId: new mongoose.Types.ObjectId(currentDoctorId),
//           referalView: false
//         }
//       },

//       // 2️⃣ Join with patient collection
//       {
//         $lookup: {
//           from: "patients", 
//           localField: "patientId", 
//           foreignField: "_id",
//           as: "patient"
//         }
//       },

//       {
//         $unwind: {
//           path: "$patient",
//           preserveNullAndEmptyArrays: true
//         }
//       },
//       {
//         $lookup: {
//           from: "users",
//           let: { doctorId: { $toObjectId: "$previousDoctorId" } }, // convert to ObjectId
//           pipeline: [
//             {
//               $match: {
//                 $expr: { $eq: ["$_id", "$$doctorId"] }
//               }
//             }
//           ],
//           as: "previousDoctor"
//         }
//       },

//       // 3️⃣ Join with user (doctor) collection if you still want doctor info
//       {
//         $lookup: {
//           from: "users",
//           localField: "currentDoctorId",
//           foreignField: "_id",
//           as: "currentDoctor"
//         }
//       },
//       {
//         $unwind: {
//           path: "$currentDoctor",
//           preserveNullAndEmptyArrays: true
//         }
//       },
//       {
//         $project: {
//           "currentDoctor.password": 0
//         }
//       }
//     ]);

//     const objectId = new mongoose.Types.ObjectId(currentDoctorId); // ✅ convert to ObjectId

//     const dates = getWeekRange(); // Sunday to Saturday
//     const start = new Date(dates[0]);
//     const end = new Date(dates[6]);
//     end.setHours(23, 59, 59, 999);

//     // Get weekly attendance
//     const records = await Attendance.find({
//       currentDoctorId: objectId,
//       date: { $gte: start, $lte: end },
//     });

//     const attendanceMap = {};
//     records.forEach((record) => {
//       const key = formatDate(record.date);
//       attendanceMap[key] = record.status;
//     });

//     const today = new Date();
//     today.setHours(0, 0, 0, 0);

//     const weeklyReport = dates.map((dateObj) => {
//       const dateStr = formatDate(dateObj);
//       let status = attendanceMap[dateStr];

//       const todayStr = formatDate(new Date());
//       if (!status) {
//         status = formatDate(dateObj) > todayStr ? "Upcoming" : "Absent";
//       }

//       return { date: dateStr, status };
//     });

//     // ✅ Calculate IST-aligned todayStart and todayEnd
//     const now = new Date();
//     const IST_OFFSET = 5.5 * 60 * 60 * 1000;
//     const istNow = new Date(now.getTime() + IST_OFFSET);
//     const istStart = new Date(istNow);
//     istStart.setHours(0, 0, 0, 0);
//     const todayStart = new Date();
//     todayStart.setUTCHours(0, 0, 0, 0);
//     const todayEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);

//     // ✅ Use objectId and proper time range
//     const todayRecords = await CheckInOut.find({
//       userId: objectId,
//       checkInTime: { $gte: todayStart, $lt: todayEnd },
//     });
//     console.log(todayRecords);
//     let currentStatus = "checked-out"; // default

//     if (todayRecords.length > 0) {
//       const lastRecord = todayRecords[todayRecords.length - 1];

//       if (lastRecord.status === "checked-in") {
//         currentStatus = "checked-in";
//       } else if (lastRecord.status === "checked-out") {
//         currentStatus = "checked-out";
//       }
//     }

//     // ✅ Calculate total time
//     const totalMs = todayRecords.reduce((sum, record, index, arr) => {
//       const inTime = new Date(record.checkInTime);
//       let outTime = record.checkOutTime ? new Date(record.checkOutTime) : null;

//       if (
//         !outTime &&
//         record.status === "checked-in" &&
//         index === arr.length - 1
//       ) {
//         outTime = new Date(); // session still active
//       }

//       if (outTime && outTime > inTime) {
//         return sum + (outTime - inTime);
//       }

//       return sum;
//     }, 0);

//     console.log(totalMs);

//     res.status(200).json({
//       data: referrals,
//       currentDoctorId,
//       attendance: {
//         week: weeklyReport,
//         currentStatus,
//         today: formatDuration(totalMs),
//       }

//     });

//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Error fetching referrals", error: err.message });
//   }
// };

const getAllReferralsCurrentIdWithRefferalView = async (req, res) => {
  try {
    const { currentDoctorId } = req.params;

    if (!currentDoctorId) {
      return res.status(400).json({ message: "currentDoctorId param is required" });
    }

    const referrals = await CaseReferral.aggregate([
      // 1️⃣ Match doctor and referralView false
      {
        $match: {
          currentDoctorId: new mongoose.Types.ObjectId(currentDoctorId),
          referalView: false
        }
      },

      // 2️⃣ Join with patient collection
      {
        $lookup: {
          from: "patients", 
          localField: "patientId", 
          foreignField: "_id",
          as: "patient"
        }
      },

      {
        $unwind: {
          path: "$patient",
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $lookup: {
          from: "users",
          let: { doctorId: { $toObjectId: "$previousDoctorId" } }, // convert to ObjectId
          pipeline: [
            {
              $match: {
                $expr: { $eq: ["$_id", "$$doctorId"] }
              }
            }
          ],
          as: "previousDoctor"
        }
      },

      // 3️⃣ Join with user (doctor) collection if you still want doctor info
      {
        $lookup: {
          from: "users",
          localField: "currentDoctorId",
          foreignField: "_id",
          as: "currentDoctor"
        }
      },
      {
        $unwind: {
          path: "$currentDoctor",
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $project: {
          "currentDoctor.password": 0
        }
      }
    ]);

    const objectId = new mongoose.Types.ObjectId(currentDoctorId); // ✅ convert to ObjectId

    const dates = getWeekRange(); // Sunday to Saturday
    const start = new Date(dates[0]);
    const end = new Date(dates[6]);
    end.setHours(23, 59, 59, 999);

    // Get weekly attendance
    const records = await Attendance.find({
      currentDoctorId: objectId,
      date: { $gte: start, $lte: end },
    });

    const attendanceMap = {};
    records.forEach((record) => {
      const key = formatDate(record.date);
      attendanceMap[key] = record.status;
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const weeklyReport = dates.map((dateObj) => {
      const dateStr = formatDate(dateObj);
      let status = attendanceMap[dateStr];

      const todayStr = formatDate(new Date());
      if (!status) {
        status = formatDate(dateObj) > todayStr ? "Upcoming" : "Absent";
      }

      return { date: dateStr, status };
    });

    // ✅ Calculate IST-aligned todayStart and todayEnd
    const now = new Date();
    const IST_OFFSET = 5.5 * 60 * 60 * 1000;
    const istNow = new Date(now.getTime() + IST_OFFSET);
    const istStart = new Date(istNow);
    istStart.setHours(0, 0, 0, 0);
    const todayStart = new Date();
    todayStart.setUTCHours(0, 0, 0, 0);
    const todayEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);

    // ✅ Use objectId and proper time range
    const todayRecords = await CheckInOut.find({
      userId: objectId,
      checkInTime: { $gte: todayStart, $lt: todayEnd },
    });
    console.log(todayRecords);
    let currentStatus = "checked-out"; // default

    if (todayRecords.length > 0) {
      const lastRecord = todayRecords[todayRecords.length - 1];

      if (lastRecord.status === "checked-in") {
        currentStatus = "checked-in";
      } else if (lastRecord.status === "checked-out") {
        currentStatus = "checked-out";
      }
    }

    // ✅ Calculate total time
    const totalMs = todayRecords.reduce((sum, record, index, arr) => {
      const inTime = new Date(record.checkInTime);
      let outTime = record.checkOutTime ? new Date(record.checkOutTime) : null;

      if (
        !outTime &&
        record.status === "checked-in" &&
        index === arr.length - 1
      ) {
        outTime = new Date(); // session still active
      }

      if (outTime && outTime > inTime) {
        return sum + (outTime - inTime);
      }

      return sum;
    }, 0);

    console.log(totalMs);


    // stats data check
     const nows = new Date();

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(now.getMonth() - 6);

    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(now.getFullYear() - 1);

    // 🔹 Common function for referrals
    const getReferralStats = async (matchExtra = {}) => {
      return await CaseReferral.aggregate([
        { $match: { currentDoctorId: objectId, ...matchExtra } },
        {
          $group: {
            _id: null,
            totalReferrals: { $sum: 1 },
            totalCompletedReferrals: {
              $sum: { $cond: [{ $eq: ["$status", "complete"] }, 1, 0] }
            }
          }
        }
      ]);
    };

    // 🔹 Common function for C2C
    const getC2CStats = async (matchExtra = {}) => {
      return await C2C.aggregate([
        { $match: { currentDoctorId: objectId, ...matchExtra } },
        { $group: { _id: null, totalC2C: { $sum: 1 } } }
      ]);
    };

    // 6 months
    const referral6 = await getReferralStats({ createdAt: { $gte: sixMonthsAgo, $lte: nows } });
    const c2c6 = await getC2CStats({ createdAt: { $gte: sixMonthsAgo, $lte: nows } });

    // 1 year
    const referral1y = await getReferralStats({ createdAt: { $gte: oneYearAgo, $lte: nows} });
    const c2c1y = await getC2CStats({ createdAt: { $gte: oneYearAgo, $lte: nows } });

    // lifetime
    const referralLife = await getReferralStats();
    const c2cLife = await getC2CStats();

    
    // Points
    const user = await User.findById(objectId).select("points");
    const totalPoints = user?.points || 0;

    res.status(200).json({
      data: referrals,
      currentDoctorId,
      attendance: {
        week: weeklyReport,
        currentStatus,
        today: formatDuration(totalMs),
      },
      
 stats: {
        sixMonthsStats: {
          totalReferrals: referral6[0]?.totalReferrals || 0,
          totalCompletedReferrals: referral6[0]?.totalCompletedReferrals || 0,
          totalC2C: c2c6[0]?.totalC2C || 0,
          totalPoints
        },
        oneYearStats: {
          totalReferrals: referral1y[0]?.totalReferrals || 0,
          totalCompletedReferrals: referral1y[0]?.totalCompletedReferrals || 0,
          totalC2C: c2c1y[0]?.totalC2C || 0,
          totalPoints
        },
        lifetimeStats: {
          totalReferrals: referralLife[0]?.totalReferrals || 0,
          totalCompletedReferrals: referralLife[0]?.totalCompletedReferrals || 0,
          totalC2C: c2cLife[0]?.totalC2C || 0,
          totalPoints
        }
      }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching referrals", error: err.message });
  }
};

// ---------------------------------------------------------


// updated refreal view
const updateReferralView = async (req, res) => {
  try {
    const { patientId } = req.params;

    if (!patientId) {
      return res.status(400).json({ success: false, message: "patientId is required" });
    }
    const loggedInUserId = req.user._id;
    const referralCheck = await CaseReferral.findById(patientId);

    if (!referralCheck) {
      return res.status(404).json({ success: false, message: "Referral not found" });
    }

    if (
      req.user.role !== "admin" &&
      referralCheck.currentDoctorId.toString() !== loggedInUserId.toString()
    ) {
      return res.status(403).json({ success: false, message: "Not authorized..." });
    }

    referralCheck.referalView = true;
    await referralCheck.save();

    res.status(200).json({
      success: true,
      message: "Referral view updated successfully",
      data: referralCheck
    });

  } catch (error) {
    console.error("Error updating referral view:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};
// --------------------------------------------------------- 

// const getReferralsByPhone = async (req, res) => {
//   try {
//     const { phone } = req.params;
//     const { status } = req.query;

//     if (!phone) {
//       return res.status(400).json({ message: "Phone param is required" });
//     }

//     // Build match condition
//     const matchCondition = { ReferencePhone: phone };
//     if (status) {
//       matchCondition.status = status;
//     }

//     const referrals = await CaseReferral.aggregate([
//       {
//         $match: matchCondition
//       },
//       {
//         $lookup: {
//           from: "users",
//           localField: "ReferencePhone",
//           foreignField: "phoneNo",
//           as: "referenceUser"
//         }
//       },
//       // {
//       //   $unwind: {
//       //     path: "$referenceUser",
//       //     preserveNullAndEmptyArrays: true
//       //   }
//       // },
//       {
//         $sort: { createdAt: -1 }
//       }
//     ]);

//     if (!referrals.length) {
//       return res.status(404).json({ message: `No referral found for phone Number` });
//     }

//     res.status(200).json({
//       message: "Referral data fetched successfully",
//       data: referrals
//     });

//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Error fetching referrals", error: err.message });
//   }
// };

const getReferralsByPhone = async (req, res) => {
  try {
    const { phone } = req.params;
    const { status, Forum } = req.query; // 👈 take forum from query

    if (!phone) {
      return res.status(400).json({ message: "Phone param is required" });
    }

    // Build match condition
    const matchCondition = { ReferencePhone: phone };

    if (status) {
      matchCondition.status = status;
    }

    if (Forum === "true") {   // 👈 only when ?forum=true is passed
      matchCondition.ifForum = true;
    }

    const referrals = await CaseReferral.aggregate([
      { $match: matchCondition },
      {
        $lookup: {
          from: "users",
          localField: "ReferencePhone",
          foreignField: "phoneNo",
          as: "referenceUser"
        }
      },
      { $sort: { createdAt: -1 } }
    ]);

    if (!referrals.length) {
      return res.status(404).json({ message: `No referral found for phone Number` });
    }

    res.status(200).json({
      message: "Referral data fetched successfully",
      data: referrals
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching referrals", error: err.message });
  }
};



// get reffrelby id and patient pipeline

const getReferralById = async (req, res) => {
  try {
    const { id } = req.params;


    const referral = await CaseReferral.findById(id)
      .populate("departmentId")
      .populate("doctorId")


    if (!referral) {
      return res.status(404).json({ message: "Referral not found" });
    }


    const patientId = referral._id;


    const pipelines = await Pipeline.find({ patientId })
      .populate("departmentId")
      .populate("currentDoctorId");



    const user = await User.findOne({ phoneNo: referral.ReferencePhone });

    if (!user) {
      return res.status(404).json({ message: `User with phone number not found` });
    }

    res.status(200).json({
      referral,
      pipelines,
      referenceUser: user
    });

  } catch (err) {
    res.status(500).json({ message: "Error fetching data", error: err.message });
  }
};


// updatedReferealbyid
const updateReferralById = async (req, res) => {
  try {
    const referral = await CaseReferral.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!referral) {
      return res.status(404).json({ message: "Referral not found" });
    }
    res.status(200).json({ message: "Referral updated", data: referral });
  } catch (err) {
    res.status(400).json({ message: "Error updating referral", error: err.message });
  }
};

// 
const deleteReferralById = async (req, res) => {
  try {
    const referral = await CaseReferral.findByIdAndDelete(req.params.id);
    if (!referral) {
      return res.status(404).json({ message: "Referral not found" });
    }
    res.status(200).json({ message: "Referral deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting referral", error: err.message });
  }
};

const getForumReferrals = async (req, res) => {
  try {
    const referrals = await CaseReferral.find({ ifForum: true })
      .populate("departmentId")
      .populate("doctorId")
      .populate("currentDoctorId");

    if (!referrals.length) {
      return res.status(404).json({ message: "No forum referrals found" });
    }

    res.status(200).json({ data: referrals });
  } catch (err) {
    res.status(500).json({ message: "Error fetching forum referrals", error: err.message });
  }
};


// ---------------------------------------


// const updatePointsByPatientId = async (req, res) => {
//   try {
//     const { amount, percentage } = req.body;
//     const { patientId } = req.params;
//     console.log(patientId);

//     if (!patientId || !amount) {
//       return res.status(400).json({ message: "patientId and amount are required" });
//     }

//     if (!mongoose.Types.ObjectId.isValid(patientId)) {
//       return res.status(400).json({ message: "Invalid patientId format" });
//     }

//     const patientCase = await CaseReferral.findById(patientId);
//     if (!patientCase) {
//       return res.status(404).json({ message: "Patient case not found" });
//     }

//     if (patientCase.status === "complete") {
//       return res.status(400).json({ message: "its already marked as complete." });
//     }

//     if (patientCase.status !== "ipDishcharge") {
//       return res.status(400).json({
//         message: `Pipeline status is not as ipDischarge`
//       });
//     }
//     // ✅ Check pipeline status BEFORE any update
//     const pipelineRecord = await Pipeline.findOne({ patientId: patientId });


//     if (!pipelineRecord) {
//       return res.status(404).json({ message: "No pipeline record found for this patient" });
//     }



//     const newPoints = calculatePoints(amount, percentage || 2);
//     patientCase.points = (patientCase.points || 0) + newPoints;
//     await patientCase.save();

//     const referencePhone = patientCase.ReferencePhone?.trim();
//     if (!referencePhone) {
//       return res.status(400).json({ message: "No ReferencePhone found for patient case" });
//     }

//     const referringUser = await User.findOne({
//       phoneNo: { $regex: `^${referencePhone}$`, $options: "i" }
//     });

//     if (!referringUser) {
//       return res.status(404).json({ message: "Referring user not found" });
//     }

//     referringUser.TotalPoints = (referringUser.TotalPoints || 0) + newPoints;
//     await referringUser.save();

//     await CaseReferral.updateOne({ _id: patientId }, { $set: { status: "complete" } });

//     const pipe = await Pipeline.findOneAndUpdate(
//       {
//         patientId: patientId,
//         caseClosestatus: { $eq: "IP Discharge" }
//       },
//       {
//         $set: { caseClosestatus: "complete" }
//       },
//       { new: true }
//     );
//    // 🟩 NEW — save entry in points history
//     await pointsHistory.create({
//       userId: referringUser._id,
//       reason: `Points added for patient referral (${patientCase.patientName || "Unknown"})`,
//       earnedPoints: newPoints,
//       type: "add",
//       from:"casereferral"
//     });


//     res.status(200).json({
//       message: "Points added and pipeline status updated to complete",
//       patientId,
//       percentageUsed: percentage || 2,
//       addedPointsThisTime: newPoints,
//       Points: patientCase.points,
//       TotalPoints: referringUser.TotalPoints
//     });

//   } catch (error) {
//     console.error("Error updating points:", error);
//     res.status(500).json({ message: "Server error" });
//   }
// };

// admin dashboard


// const getStats = async (req, res) => {
//   try {
   
//     const referralStats = await CaseReferral.aggregate([
//       {
//         $facet: {
//           activeReferrals: [
//             { $match: { status: "pending" } },
//             { $count: "count" }
//           ],
//           totalReferrals: [
//             { $count: "count" }
//           ]
//         }
//       },
//       {
//         $project: {
//           activeReferrals: { $ifNull: [{ $arrayElemAt: ["$activeReferrals.count", 0] }, 0] },
//           totalReferrals: { $ifNull: [{ $arrayElemAt: ["$totalReferrals.count", 0] }, 0] }
//         }
//       }
//     ]);

   
//     const userStats = await User.aggregate([
//       { $count: "totalEmployees" }
//     ]);
//      // 🔹 Current month referral report (status wise)
//     const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
//     const startOfNextMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1);

//    const currentMonthReport = await CaseReferral.aggregate([
//   {
//     $match: {
//       createdAt: { $gte: startOfMonth, $lt: startOfNextMonth }
//     }
//   },
//   {
//     $group: {
//       _id: "$status",
//       count: { $sum: 1 }
//     }
//   },
//   {
//     $project: {
//       _id: 0,          // remove _id
//       status: "$_id",  // rename _id to status
//       count: 1
//     }
//   }
// ]);


//     let yearWiseReport = [];
//     if (req.query.year) {
//       const year = parseInt(req.query.year);
//       const startOfYear = new Date(year, 0, 1);
//       const startOfNextYear = new Date(year + 1, 0, 1);

//       yearWiseReport = await CaseReferral.aggregate([
//         {
//           $match: {
//             createdAt: { $gte: startOfYear, $lt: startOfNextYear }
//           }
//         },
//         {
//           $group: {
//             _id: "$status",
//             count: { $sum: 1 }
//           }
//         },
//         {
//           $project: {
//             _id: 0,
//             status: "$_id",
//             count: 1
//           }
//         }
//       ]);
//     }


//     res.status(200).json({
//       success: true,
//       data: {
//         activeReferrals: referralStats[0].activeReferrals,
//         totalReferrals: referralStats[0].totalReferrals,
//         totalEmployees: userStats[0]?.totalEmployees || 0,
//         currentMonthReport,
//         yearWiseReport
        
//       }
//     });

//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: "Error while fetching stats",
//       error: error.message
//     });
//   }
// };


const updatePointsByPatientId = async (req, res) => {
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
     from: ("is2x" in patientCase) ? "careconnect" : "casereferral",
    });

  // 🟢 ✅ Send Notification to createdBy user
    if (patientCase.createdBy) {
      const createdByUser = await User.findById(patientCase.createdBy);

      if (createdByUser) {
        const heading = "🎉 Points Update";
        const message = `You’ve earned ${newPoints} points for your referral — case marked complete!`;

        try {
          // ✅ Push notification via OneSignal
          await OneSignalService.sendToUsers(createdByUser._id.toString(), message, heading, {
            type: "points_update",
            points: newPoints,
            patientId: patientId.toString(),
          });

          // ✅ Save notification in DB
          await Notification.create({
            title: heading,
            body: message,
            userId: createdByUser._id,
          });

          console.log(`✅ Points notification sent to: ${createdByUser.userName}`);
        } catch (err) {
          console.error("❌ Failed to send points notification:", err.message);
        }
      }
    }







    res.status(200).json({
         message: doubled
    ? "Points added (double applied!) and pipeline status updated to complete"
    : "Points added and pipeline status updated to complete",
      patientId,
      percentageUsed: percentage || 2,
      addedPointsThisTime: newPoints,
      Points: patientCase.points,
      TotalPoints: referringUser.TotalPoints
    });

  } catch (error) {
    console.error("Error updating points:", error);
    res.status(500).json({ message: "Server error" });
  }
};


// ----------------------------------------

const getStats = async (req, res) => {
  try {
    // 🔹 Active & Total referrals
    const referralStats = await CaseReferral.aggregate([
      {
        $facet: {
          activeReferrals: [
            { $match: { status: "pending" } },
            { $count: "count" }
          ],
          totalReferrals: [
            { $count: "count" }
          ]
        }
      },
      {
        $project: {
          activeReferrals: { $ifNull: [{ $arrayElemAt: ["$activeReferrals.count", 0] }, 0] },
          totalReferrals: { $ifNull: [{ $arrayElemAt: ["$totalReferrals.count", 0] }, 0] }
        }
      }
    ]);

    // 🔹 Employees
    const currentMonth = new Date().getMonth();   

    const userStats = await User.aggregate([{ $count: "totalEmployees" }]);
// 🔹 New Employees in Current Month
const newEmployeesStats = await User.aggregate([
  {
    $match: {
      $expr: {
        $and: [
          { $eq: [{ $month: "$createdAt" }, currentMonth + 1] }, // +1 because Mongo month starts from 1
         
        ]
      }
    }
  },
  { $count: "newEmployees" }
]);



    // 🔹 Current Month vs Previous Month Report
    const now = new Date();

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfNextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    const startOfPrevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const startOfNextPrevMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Current Month Counts
    const currentMonthReport = await CaseReferral.aggregate([
      { $match: { createdAt: { $gte: startOfMonth, $lt: startOfNextMonth } } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
      { $project: { _id: 0, status: "$_id", count: 1 } }
    ]);

    // Previous Month Counts
    const prevMonthReport = await CaseReferral.aggregate([
      { $match: { createdAt: { $gte: startOfPrevMonth, $lt: startOfNextPrevMonth } } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
      { $project: { _id: 0, status: "$_id", count: 1 } }
    ]);
const nows = new Date();
const currentDay = nows.getDate();  
const pendingCaseReferrals = await CaseReferral.aggregate([
  {
    $match: {
      status: "pending",
      $expr: {
        $and: [
          { $eq: [{ $dayOfMonth: "$createdAt" }, currentDay] },
         
        ]
      }
    }
  },
  { $count: "pendingCount" }
]);
    // Convert to object
    const currentMonthObj = Object.fromEntries(currentMonthReport.map(r => [r.status, r.count]));
    const prevMonthObj = Object.fromEntries(prevMonthReport.map(r => [r.status, r.count]));

    // Merge & Calculate %
    const monthWiseReport = Object.keys({ ...currentMonthObj, ...prevMonthObj }).map(status => {
      const current = currentMonthObj[status] || 0;
      const previous = prevMonthObj[status] || 0;

      let percentage = 0;
      if (previous > 0) {
        percentage = (current / previous) * 100;
      } else if (current > 0) {
        percentage = 100; // first time data
      }

      return { status, current, previous, percentage: percentage.toFixed(2) + "%" };
    });

    // 🔹 Current month total referrals count
const currentMonthTotalReferrals = await CaseReferral.countDocuments({
  createdAt: { $gte: startOfMonth, $lt: startOfNextMonth }
});

// 🔹 Previous month total referrals count
const prevMonthTotalReferrals = await CaseReferral.countDocuments({
  createdAt: { $gte: startOfPrevMonth, $lt: startOfNextPrevMonth }
});


// 🔹 Percentage calculation
let currentMonthTotalPercentage = "0%";
if (prevMonthTotalReferrals > 0) {
  currentMonthTotalPercentage =
    ((currentMonthTotalReferrals / prevMonthTotalReferrals) * 100).toFixed(2) + "%";
} else if (currentMonthTotalReferrals > 0) {
  currentMonthTotalPercentage = "100%";
}

    // 🔹 Dynamic year report with percentage vs previous year
    let yearWiseReport = [];
    if (req.query.year) {
      const year = parseInt(req.query.year);

      const startOfYear = new Date(year, 0, 1);
      const startOfNextYear = new Date(year + 1, 0, 1);
      const startOfPrevYear = new Date(year - 1, 0, 1);
      const startOfNextPrevYear = new Date(year, 0, 1);

      // Current Year Counts
      const currentYearReport = await CaseReferral.aggregate([
        { $match: { createdAt: { $gte: startOfYear, $lt: startOfNextYear } } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
        { $project: { _id: 0, status: "$_id", count: 1 } }
      ]);

      // Previous Year Counts
      const prevYearReport = await CaseReferral.aggregate([
        { $match: { createdAt: { $gte: startOfPrevYear, $lt: startOfNextPrevYear } } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
        { $project: { _id: 0, status: "$_id", count: 1 } }
      ]);

      // Convert arrays to object { status: count }
      const currentYearObj = Object.fromEntries(currentYearReport.map(r => [r.status, r.count]));
      const prevYearObj = Object.fromEntries(prevYearReport.map(r => [r.status, r.count]));

      // Merge and calculate %
      yearWiseReport = Object.keys({ ...currentYearObj, ...prevYearObj }).map(status => {
        const current = currentYearObj[status] || 0;
        const previous = prevYearObj[status] || 0;

        let percentage = 0;
        if (previous > 0) {
          percentage = (current / previous) * 100;
        } else if (current > 0) {
          percentage = 100;
        }

        return { status, current, previous, percentage: percentage.toFixed(2) + "%" };
      });
    }

    res.status(200).json({
      success: true,
      data: {
        activeReferrals: referralStats[0].activeReferrals,
        totalReferrals: referralStats[0].totalReferrals,
        totalEmployees: userStats[0]?.totalEmployees || 0,
        monthWiseReport,
        currentMonthNewEmployee:newEmployeesStats,
        todayNewCaserefer:pendingCaseReferrals,
         currentMonthTotalPercentage: currentMonthTotalPercentage,
        yearWiseReport
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error while fetching stats",
      error: error.message
    });
  }
};




// -------------------------
const getDoctorStats = async (req, res) => {
  try {
    const { currentDoctorId } = req.params;
    let { range } = req.query; // "6months", "1year", "lifetime"

    if (!currentDoctorId) {
      return res.status(400).json({ message: "currentDoctorId param is required" });
    }

    const objectId = new mongoose.Types.ObjectId(currentDoctorId);

    // ✅ Default to 6months if range not passed
    if (!range) range = "6months";

    // 📅 Date filters
    const now = new Date();
    let matchStage = { currentDoctorId: objectId };

    if (range === "6months") {
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
      matchStage.createdAt = { $gte: sixMonthsAgo, $lte: now };
    } else if (range === "1year") {
      const oneYearAgo = new Date();
      oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
      matchStage.createdAt = { $gte: oneYearAgo, $lte: now };
    } else if (range === "lifetime") {
      // ❌ no date filter
    }

    // 🔹 Referrals aggregation
    const referralStats = await CaseReferral.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: null,
          totalReferrals: { $sum: 1 },
          totalCompletedReferrals: {
            $sum: { $cond: [{ $eq: ["$status", "complete"] }, 1, 0] }
          }
        }
      }
    ]);

    // 🔹 C2C aggregation
    const c2cStats = await C2C.aggregate([
      { $match: matchStage },
      { $group: { _id: null, totalC2C: { $sum: 1 } } }
    ]);

    // 🔹 User Points (always lifetime)
    const user = await User.findById(objectId).select("points");
    const totalPoints = user?.points || 0;

    // ✅ Build response
    res.status(200).json({
      success: true,
      stats: {
        range,
        totalReferrals: referralStats[0]?.totalReferrals || 0,
        totalCompletedReferrals: referralStats[0]?.totalCompletedReferrals || 0,
        totalC2C: c2cStats[0]?.totalC2C || 0,
        totalPoints
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching stats", error: err.message });
  }
};



const getForumAndPointsChart = async (req, res) => {
  try {
    const { month = "6months" } = req.query;
    const now = new Date();

    // ===============================
    // Calculate start and end date
    // ===============================
    const endDate = new Date(now.getFullYear(), now.getMonth(), 1);
    const startDate = new Date(endDate);

    if (month === "lastmonth") startDate.setMonth(endDate.getMonth() - 1);
    else if (month === "3months") startDate.setMonth(endDate.getMonth() - 3);
    else startDate.setMonth(endDate.getMonth() - 6);

    // ===============================
    // Forum-wise calculation (points ignore)
    // ===============================
    const allForums = await CaseReferral.distinct("Forum");
    const forumData = await CaseReferral.aggregate([
      { $match: { createdAt: { $gte: startDate, $lt: endDate } } },
      { $group: { _id: "$Forum", count: { $sum: 1 }, totalPoints: { $sum: "$points" } } },
    ]);

    const totalCountAllForums = forumData.reduce((a, b) => a + b.count, 0) || 1;

    const forums = allForums.map(forum => {
      const found = forumData.find(fd => fd._id === forum);
      let value = "0.0";

      if (found) {
        // Forum exists → calculate by count only, ignore points
        value = ((found.count / totalCountAllForums) * 100).toFixed(1);
      }

      return { [forum.toUpperCase()]: `${value}%` };
    });

    // ===============================
    // Month-wise points calculation (forum ignore)
    // ===============================
   // ===============================
// Month-wise points calculation (forum ignore)
// ===============================
const pointsData = await CaseReferral.aggregate([
  { $match: { createdAt: { $gte: startDate, $lt: endDate } } },
  { $group: { _id: { $month: "$createdAt" }, totalPoints: { $sum: "$points" } } },
  { $sort: { "_id": 1 } }
]);

const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const points = {};
let temp = new Date(startDate);

while (temp < endDate) {
  const m = temp.getMonth() + 1;
  const monthName = monthNames[m - 1];
  const found = pointsData.find(pd => pd._id === m);

  // just take totalPoints or 0
  points[monthName] = found ? found.totalPoints : 0;

  temp.setMonth(temp.getMonth() + 1);
}

    // ===============================
    // Final response
    // ===============================
    res.status(200).json({
      success: true,
      forums,
      points
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message
    });
  }
};



// const getOverallPointsSummary = asyncHandler(async (req, res) => {
//   try {
//     const months = parseInt(req.query.months) || 3; // default 3 months

//     const now = new Date();

//     // ✅ Step 1: Get start date = (current month - months)
//     const startDate = new Date(now.getFullYear(), now.getMonth() - months, 1);

//     // ✅ Step 2: Get end date = last day of previous month
//     const endDate = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

//     const result = await User.aggregate([
//       {
//         // ✅ Match only active users updated between startDate and endDate
//         $match: {
//           updatedAt: { $gte: startDate, $lte: endDate },
//           isDeleted: false,
//         },
//       },
//       {
//         // ✅ Group total users and sum of points
//         $group: {
//           _id: null,
//           totalUsers: { $sum: 1 },
//           totalPointsAllUsers: { $sum: "$TotalPoints" },
//         },
//       },
//       {
//         // ✅ Convert total points into percentage out of 100 (capped)
//         $project: {
//           _id: 0,
//           totalUsers: 1,
//           totalPointsAllUsers: 1,
//           percentage: {
//             $cond: [
//               { $eq: ["$totalPointsAllUsers", 0] },
//               0,
//               {
//                 $min: [
//                   {
//                     $round: [
//                       {
//                         $divide: ["$totalPointsAllUsers", 100],
//                       },
//                       2,
//                     ],
//                   },
//                   100,
//                 ],
//               },
//             ],
//           },
//         },
//       },
//     ]);

//     const summary =
//       result.length > 0
//         ? result[0]
//         : { totalUsers: 0, totalPointsAllUsers: 0, percentage: 0 };

//     res.status(200).json({
//       success: true,
//       months,
//       data: summary,
//       range: {
//         startDate,
//         endDate,
//       },
//       message: `Overall total points (max 100%) excluding current month for last ${months} months`,
//     });
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({
//       success: false,
//       message: "Server Error",
//       error: error.message,
//     });
//   }
// });

const getOverallPointsSummary = asyncHandler(async (req, res) => {
  try {
    const months = parseInt(req.query.months) || 3;
    const now = new Date();

    // ✅ Exclude current month:
    // Start = (current month - months)
    // End = last day of previous month
    const startDate = new Date(now.getFullYear(), now.getMonth() - months, 1);
    const endDate = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

    const result = await User.aggregate([
      {
        $match: {
          updatedAt: { $gte: startDate, $lte: endDate },
          isDeleted: false, // only active users
        },
      },
      {
        $group: {
          _id: null,
          totalUsers: { $sum: 1 },
          totalPointsAllUsers: { $sum: "$TotalPoints" },
        },
      },
      {
        $project: {
          _id: 0,
          totalUsers: 1,
          totalPointsAllUsers: 1,
          percentage: {
            $cond: [
              { $eq: ["$totalPointsAllUsers", 0] },
              0,
              {
                $min: [
                  {
                    $round: [
                      {
                        $divide: ["$totalPointsAllUsers", 100],
                      },
                      2,
                    ],
                  },
                  100,
                ],
              },
            ],
          },
        },
      },
    ]);

    const summary =
      result.length > 0
        ? result[0]
        : { totalUsers: 0, totalPointsAllUsers: 0, percentage: 0 };

    res.status(200).json({
      success: true,
      months,
      data: summary,
      range: { startDate, endDate },
      message: `Overall total points (max 100%) for last ${months} months excluding current month`,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
});








module.exports = {
  createReferral,
  getAllReferrals,
  getReferralById,
  deleteReferralById,
  updateReferralById,
  getReferralsByPhone,
  getAllReferralsCurrentId,
  getForumReferrals,
  updateReferralView,
  getAllReferralsCurrentIdWithRefferalView,
  updatePointsByPatientId,
  validationRefrral,
  getStats,
  getDoctorStats,
  getForumAndPointsChart,
  getOverallPointsSummary,
  getForumAndPointsChart
  
};


