const PointsHistory = require("../models/PointsHistoryModel");
const CaseReferral = require("../models/caseReferralModel");
const asyncHandler = require("../utils/asyncHandler");



// const getPointsHistoryByUser = async (req, res) => {
//   try {
//     const userId = req.user._id;

//     // Query params
//     const { month, year, status, page = 1, limit = 10 } = req.query;

//     const filter = { userId };

//     // Filter by type
//     if (status === 'earned') filter.earnedPoints = { $exists: true };
//     if (status === 'used') filter.usedPoints = { $exists: true };

//     // Filter by month/year
//     if (month && year) {
//       const start = new Date(year, month - 1, 1); // month is 0-indexed
//       const end = new Date(year, month, 1); // first day of next month
//       filter.date = { $gte: start, $lt: end };
//     }

//     // Pagination
//     const skip = (parseInt(page) - 1) * parseInt(limit);

//     // Fetch data
//     const history = await PointsHistory.find(filter)
//       .sort({ date: -1 })
//       .skip(skip)
//       .limit(parseInt(limit))
//       .lean();

//     if (!history.length) {
//       return res
//         .status(404)
//         .json({ success: false, message: "No history found for this staff" });
//     }

//     const total = await PointsHistory.countDocuments(filter);

//     res.status(200).json({
//       success: true,
//       history,
//       page: parseInt(page),
//       limit: parseInt(limit),
//       totalPages: Math.ceil(total / parseInt(limit)),
//       totalRecords: total,
//     });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };

const getPointsHistoryByUser = async (req, res) => {
  try {
    const userId = req.user._id;

    // Query params
    const { month, year, status, page = 1, limit = 10 } = req.query;

    const match = { userId: userId };

    // Filter by status
    if (status === 'earned') match.earnedPoints = { $exists: true };
    if (status === 'used') match.usedPoints = { $exists: true };

    // Filter by month/year
    if (month && year) {
      const start = new Date(year, month - 1, 1);
      const end = new Date(year, month, 1);
      match.date = { $gte: start, $lt: end };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const limitNum = parseInt(limit);

    // Aggregation pipeline
    const history = await PointsHistory.aggregate([
      { $match: match },                      // filter
      { $sort: { date: -1 } },               // sort by date descending
      { $skip: skip },                        // pagination skip
      { $limit: limitNum },                   // pagination limit
      {
        $project: {                           // clean up output if needed
          userId: 1,
          reason: 1,
          type: 1,
          date: 1,
          earnedPoints: 1,
          usedPoints: 1,
        },
      },
    ]);

    // Total count for pagination
    const total = await PointsHistory.countDocuments(match);

     if (!history.length) {
      return res.status(200).json({
        success: true,
        message: "No history found for this staff",
        history: [],
        page: parseInt(page),
        limit: limitNum,
        totalPages: 0,
        totalRecords: 0,
      });
    }


    res.status(200).json({
      success: true,
      history,
      page: parseInt(page),
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
      totalRecords: total,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};



const getAllPointsHistory = asyncHandler(async (req, res, next) => {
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


// const getAllPointsHistory = async (req, res) => {
//   try {
//     const history = await PointsHistory.find()
//       .sort({ date: -1 }) // latest first
//       .lean();

//     if (!history.length) {
//       return res
//         .status(404)
//         .json({ success: false, message: "No points history found" });
//     }

//     res.status(200).json({ success: true, history });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };







module.exports = {  getPointsHistoryByUser,getAllPointsHistory };
