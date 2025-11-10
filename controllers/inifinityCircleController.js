const mongoose = require("mongoose");
const CaseReferral = require("../models/caseReferralModel");
const DepartmentCountModel = require("../models/departmentCountModel");
const User = require("../models/userModels");
const C2C = require("../models/C2CModel");
const Pipeline = require("../models/pipelineModel");
const calculatePoints = require("../utils/calculatePoints");
const Attendance = require("../models/attendanceModel");
const CheckInOut = require("../models/checkIncheckOutModel");
const asyncHandler = require("../utils/asyncHandler");
const { getWeekRange } = require("../utils/getWeekRange");
const socialMedia = require("../models/socialMediaModel"); 
// creatrefreal

const createInfinityCircle = async (req, res) => {
  try {
    const { ReferencePhone, Forum, patientPhone } = req.body;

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
    req.body.is2x = true;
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
      { departmentId: referral.departmentId },
      {
        $inc: { DeparmentCount: 1 },
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
      }
    );


    res.status(201).json({
      message: "Referral created, pipeline updated, and totalReferals incremented",
      data: referral
    });

  } catch (err) {
    console.error("Error creating referral:", err);
    res.status(400).json({ message: "Failed to create", error: err.message });
  }
};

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

// const getAllReferrals = asyncHandler(async (req, res, next) => {
//   try {
//     let { search, status, Forum, page = 1, limit = 10 } = req.query;
//     page = parseInt(page);
//     limit = parseInt(limit);

//     const matchStage = {};

//     if (search) {
//       matchStage.$or = [
//         { "doctor.userName": { $regex: search, $options: "i" } },
//         { "doctor.phoneNo": { $regex: search, $options: "i" } },
//         { "patient.patientName": { $regex: search, $options: "i" } },
//         { "patient.patientPhone": { $regex: search, $options: "i" } },
//         { "patientName": { $regex: search, $options: "i" } },
//         { "patientPhone": { $regex: search, $options: "i" } },
//       ];
//     }

//     // ✅ Status filter (from CaseReferral collection itself)
//     if (status) {
//       matchStage.status = status;
//       // If multiple statuses possible => { $in: status.split(",") }
//     }


//     // ✅ Forum filter
//     if (Forum) {
//       matchStage.Forum = { $regex: Forum, $options: "i" };
//       // case-insensitive match
//     }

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
//       {
//         $lookup: {
//           from: "users",
//           let: { refPhone: "$ReferencePhone" },
//           pipeline: [
//             {
//               $match: {
//                 $expr: { $eq: ["$phoneNo", "$$refPhone"] } // string === string
//               }
//             },
//             {
//               $project: {
//                 _id: 1,
//                 userName: 1,
//                 phoneNo: 1,
//                 role: 1
//               }
//             }
//           ],
//           as: "referredUser"
//         }
//       }
//       ,

//       // apply search if provided
//       { $match: matchStage },
//       { $sort: { createdAt: -1 } },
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




// const getAllStatus = asyncHandler(async (req, res) => {
//   try {
//     let { search, type, date, page = 1, limit = 10 } = req.query;
//     page = parseInt(page);
//     limit = parseInt(limit);

//     // ✅ Select collection by type
//     let Model;
//     if (type === "socialMedia") {
//       Model = socialMedia;
//     } else {
//       return res.status(200).json({
//         success: true,
//         message: "Invalid type",
//         data: [],
//       });
//     }

//     // ✅ Aggregation pipeline
//     const pipeline = [
//       {
//         $lookup: {
//           from: "users",
//           localField: "requestedBy",
//           foreignField: "_id",
//           as: "requestedUser",
//         },
//       },
//       {
//         $unwind: {
//           path: "$requestedUser",
//           preserveNullAndEmptyArrays: true,
//         },
//       },
//     ];

//     const matchStage = {};

//     // 🔹 Date filter
//    // 🔹 Date filter (by createdAt)
// if (date && date.trim() !== "") {
//   const [day, month, year] = date.split("-").map(Number);
//   const start = new Date(year, month - 1, day, 0, 0, 0);
//   const end = new Date(year, month - 1, day, 23, 59, 59);
//   matchStage.createdAt = { $gte: start, $lte: end };
// }

//     // 🔹 Search filter
//     if (search && search.trim() !== "") {
//       matchStage.$or = [
//         { socialMedia: { $regex: search, $options: "i" } },
//         { statusHeading: { $regex: search, $options: "i" } },
//         { checkDeparment: { $regex: search, $options: "i" } },
//         { formattedDate: { $regex: search, $options: "i" } },
//         { "requestedUser.userName": { $regex: search, $options: "i" } },
//       ];
//     }

//     if (Object.keys(matchStage).length > 0) {
//       pipeline.push({ $match: matchStage });
//     }

//     pipeline.push(
//       { $sort: { createdAt: -1 } },
//       {
//         $facet: {
//           metadata: [
//             { $count: "total" },
//             {
//               $addFields: {
//                 page,
//                 limit,
//                 totalPages: { $ceil: { $divide: ["$total", limit] } },
//               },
//             },
//           ],
//           data: [{ $skip: (page - 1) * limit }, { $limit: limit }],
//         },
//       },
//       { $unwind: { path: "$metadata", preserveNullAndEmptyArrays: true } },
//       {
//         $project: {
//           total: "$metadata.total",
//           page: "$metadata.page",
//           limit: "$metadata.limit",
//           totalPages: "$metadata.totalPages",
//           data: 1,
//         },
//       }
//     );

  
//     const result = await Model.aggregate(pipeline);
   

//     // ✅ Send response
//     res.status(200).json({
//       success: true,
//       message: "Social media statuses fetched successfully",
//       count: result[0]?.total || 0,
//       currentPage: result[0]?.page || page,
//       totalPages: result[0]?.totalPages || 0,
//       data: result[0]?.data || [],
//     });
//   } catch (error) {
//     console.error("❌ Error fetching social media:", error);
//     res.status(500).json({
//       success: false,
//       message: "Error fetching social media",
//       error: error.message,
//     });
//   }
// });

const getAllStatus = asyncHandler(async (req, res) => {
  try {
    let { search, type, date, page = 1, limit = 10 } = req.query;
    page = parseInt(page);
    limit = parseInt(limit);

    // ✅ Select collection by type
    let Model;
    if (type === "socialMedia") {
      Model = socialMedia;
    } else {
      return res.status(200).json({
        success: true,
        message: "Invalid type",
        data: [],
      });
    }

    // ✅ Aggregation pipeline
    const pipeline = [
      {
        $lookup: {
          from: "users",
          localField: "requestedBy",
          foreignField: "_id",
          as: "requestedUser",
        },
      },
      {
        $unwind: {
          path: "$requestedUser",
          preserveNullAndEmptyArrays: true,
        },
      },
    ];

    const matchStage = {};

    // ✅ Only approved & rejected
    matchStage.status = { $in: ["approved", "rejected"] };

    // 🔹 Date filter (by createdAt)
    if (date && date.trim() !== "") {
      const [day, month, year] = date.split("-").map(Number);
      const start = new Date(year, month - 1, day, 0, 0, 0);
      const end = new Date(year, month - 1, day, 23, 59, 59);
      matchStage.createdAt = { $gte: start, $lte: end };
    }

    // 🔹 Search filter
    if (search && search.trim() !== "") {
      matchStage.$or = [
        { socialMedia: { $regex: search, $options: "i" } },
        { statusHeading: { $regex: search, $options: "i" } },
        { checkDeparment: { $regex: search, $options: "i" } },
        { formattedDate: { $regex: search, $options: "i" } },
        { "requestedUser.userName": { $regex: search, $options: "i" } },
      ];
    }

    // ✅ Push filters if present
    if (Object.keys(matchStage).length > 0) {
      pipeline.push({ $match: matchStage });
    }

    // ✅ Pagination & sorting
    pipeline.push(
      { $sort: { createdAt: -1 } },
      {
        $facet: {
          metadata: [
            { $count: "total" },
            {
              $addFields: {
                page,
                limit,
                totalPages: { $ceil: { $divide: ["$total", limit] } },
              },
            },
          ],
          data: [{ $skip: (page - 1) * limit }, { $limit: limit }],
        },
      },
      { $unwind: { path: "$metadata", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          total: "$metadata.total",
          page: "$metadata.page",
          limit: "$metadata.limit",
          totalPages: "$metadata.totalPages",
          data: 1,
        },
      }
    );

    // ✅ Run aggregation
    const result = await Model.aggregate(pipeline);

    res.status(200).json({
      success: true,
      message: "Social media statuses fetched successfully",
      count: result[0]?.total || 0,
      currentPage: result[0]?.page || page,
      totalPages: result[0]?.totalPages || 0,
      data: result[0]?.data || [],
    });
  } catch (error) {
    console.error("❌ Error fetching social media:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching social media",
      error: error.message,
    });
  }
});





module.exports = {
  createInfinityCircle,
  validationRefrral,
  getAllStatus
}




