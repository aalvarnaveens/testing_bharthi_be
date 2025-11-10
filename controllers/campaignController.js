const Campaign = require("../models/campaignModel");
const mongoose = require("mongoose");




exports.createCampaign = async (req, res) => {
  try {
    const { name, date, Forum, campaign, departmentId, notes } = req.body;

   
    if (!name || !date || !departmentId) {
      return res.status(400).json({
        success: false,
        message: "Name, Date, and Department ID are required."
      });
    }

   
    const allowedForums = ["jci", "ima", "yes", "yi", "bni", "rotary", "others"];
    if (Forum && !allowedForums.includes(Forum)) {
      return res.status(400).json({
        success: false,
        message: `Forum must be one of: ${allowedForums.join(", ")}`
      });
    }

  
    const newCampaign = new Campaign({
      name,
      date,
      Forum,
      campaign,
      departmentId,
      notes
    });

  
    await newCampaign.save();

    res.status(201).json({
      success: true,
      message: "Campaign created successfully",
      data: newCampaign
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};




//  Get all campaigns
exports.getAllCampaigns = async (req, res) => {
  try {
    const campaigns = await Campaign.find().populate("departmentId");
    res.status(200).json({
      success: true,
      data: campaigns
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// getall with pahination


// exports.getAllCampaigns = async (req, res) => {
//   try {
    
//     const page = parseInt(req.query.page) || 1;
//     const limit = parseInt(req.query.limit) || 10;
//     const skip = (page - 1) * limit;

    
//     const campaigns = await Campaign.aggregate([
//       {
//         $lookup: {
//           from: "departments", // name of Department collection
//           localField: "departmentId",
//           foreignField: "_id",
//           as: "department"
//         }
//       },
//       {
//         $unwind: {
//           path: "$department",
//           preserveNullAndEmptyArrays: true
//         }
//       },
//       {
//         $sort: { createdAt: -1 } 
//       },
//       {
//         $skip: skip
//       },
//       {
//         $limit: limit
//       }
//     ]);

    
//     const totalCount = await Campaign.countDocuments();

//     res.status(200).json({
//       success: true,
//       totalCount,
//       totalPages: Math.ceil(totalCount / limit),
//       currentPage: page,
//       data: campaigns
//     });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };




//  Get campaign by ID

exports.getCampaignById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ success: false, message: "Invalid ID" });

    const campaign = await Campaign.findById(id).populate("departmentId");
    if (!campaign)
      return res.status(404).json({ success: false, message: "Campaign not found" });

    res.status(200).json({ success: true, data: campaign });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

//  Update campaign by ID
exports.updateCampaignById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ success: false, message: "Invalid ID" });

    const campaign = await Campaign.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true
    });

    if (!campaign)
      return res.status(404).json({ success: false, message: "Campaign not found" });

    res.status(200).json({ success: true, message: "Campaign updated", data: campaign });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

//  Delete campaign by ID
exports.deleteCampaignById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ success: false, message: "Invalid ID" });

    const campaign = await Campaign.findByIdAndDelete(id);
    if (!campaign)
      return res.status(404).json({ success: false, message: "Campaign not found" });

    res.status(200).json({ success: true, message: "Campaign deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
