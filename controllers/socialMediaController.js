const SocialMedia = require("../models/socialMediaModel");
const User = require("../models/userModels");
const Department = require("../models/departmentModel");

const createSocialMedia = async (req, res) => {
  try {
    const { socialMedia, statusHeading, statusPostDate, viewCount } = req.body;
    const screenshot = req.screenshotUrl || null;
    const requestedBy = req.user?.id;
    if (!requestedBy) {
      return res.status(401).json({ success: false, message: "Unauthorized: Login required" });
    }

    // Validation
    if (!socialMedia || !statusHeading || !statusPostDate || !viewCount ||!screenshot) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0); // start of today
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1); // start of next day

    // 🟢 Step 2: Check if user already created one today
    const existingWhatsapp = await SocialMedia.findOne({
      requestedBy,
      createdAt: { $gte: today, $lt: tomorrow }
    });

    if (existingWhatsapp) {
      return res.status(400).json({
        success: false,
        message: "You can create only one socialMedia status per day"
      });
    }
    let day, month, year;
    if (statusPostDate.includes("-")) {
      const parts = statusPostDate.split("-");

      if (parts[0].length === 4) {
        // ✅ YYYY-M-D or YYYY-MM-DD
        year = parts[0];
        month = parts[1].padStart(2, "0");
        day = parts[2].padStart(2, "0");
      } else {
        // ✅ D-M-YYYY or DD-MM-YYYY
        day = parts[0].padStart(2, "0");
        month = parts[1].padStart(2, "0");
        year = parts[2];
      }
    } else {
      return res.status(400).json({ success: false, message: "Invalid date format!" });
    }

    // ✅ create a proper ISO date string so JS understands
    const formattedDateStr = `${year}-${month}-${day}`;
    const formattedDate = new Date(formattedDateStr);

    if (isNaN(formattedDate.getTime())) {
      return res.status(400).json({ success: false, message: "Invalid date value!" });
    }

    // Convert back to DD-MM-YYYY for storing
    const storedDateStr = `${day}-${month}-${year}`;
    const formattedStatusDate = new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(formattedDate);


  // ✅ Get user with departmentId
  const user = await User.findById(req.user._id);
  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found",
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
  

    const newSocialMedia = new SocialMedia({
      socialMedia,
      statusHeading,
      statusPostDate: storedDateStr,
      viewCount,
      screenshot,
      formattedDate: formattedStatusDate,
      requestedBy,
      isApproved: false,
      pendingViewCount: viewCount || 0,
      viewCount: 0,
      deparment: departmentName,
      checkDeparment,
    });

    const savedData = await newSocialMedia.save();

    res.status(201).json({
      success: true,
      message: "Social media status created successfully",
      data: savedData,
    });
  } catch (error) {
    console.error("Error creating social media status:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Server Error",
    });
  }
};

const approveSocialMedia = async (req, res) => {
  try {
    const { id } = req.params;
    const adminId = req.user?.id;
 if (!["admin", "manager"].includes(req.user.role)) {
    return res.status(403).json({ success: false, message: "Not authorized" });
  }
    const socialMedia = await SocialMedia.findById(id);
    if (!socialMedia) {
      return res.status(404).json({ success: false, message: "SocialMedia status not found" });
    }

    if (socialMedia.isApproved) {
      return res.status(400).json({ success: false, message: "Already approved" });
    }
    if (socialMedia.isRejected) {
      return res.status(400).json({ success: false, message: "Already reject. Cannot approve." });
    }
 if (socialMedia.status !== "pending") {
    return res.status(400).json({ success: false, message: `Already ${socialMedia.status}` });
  }

  // ✅ Manager department check
  if (req.user.role === "manager") {
    const manager = await User.findById(req.user._id);
    const managerDept = await Department.findById(manager.departmentId);
    if (!managerDept) {
      return res.status(400).json({ success: false, message: "Manager department not found" });
    }
    if (socialMedia.checkDeparment !== managerDept.DepartmentName) {
      return res.status(403).json({
        success: false,
        message: "Managers can only approve social media within their own department",
      });
    }
  }

    const addCount = Number(socialMedia.pendingViewCount || 0);
    const requestedBy = socialMedia.requestedBy;

    socialMedia.viewCount += addCount;
    socialMedia.pendingViewCount = 0;
    socialMedia.isApproved = true;
    socialMedia.status = "approved"; 
    socialMedia.approvedBy = adminId;
    socialMedia.approvedDate = new Date();

    const updatedSocialMedia = await socialMedia.save();

    // ✅ Update user table only when approving
    let updatedUser = null;
    if (requestedBy && addCount > 0) {
      updatedUser = await User.findByIdAndUpdate(
        requestedBy,
        { $inc: { totalViewCount: addCount } },
        { new: true } // ✅ ensures we get the updated user back
      );


    }

    res.status(200).json({
      success: true,
      message: "SocialMedia status approved successfully",
      data: {
        whatsapp: updatedSocialMedia,
        updatedUser,
      },
    });
  } catch (error) {
    console.error("Error approving SocialMedia status:", error);
    res.status(500).json({ success: false, message: error.message || "Server Error" });
  }
};



const rejectSocialMedia = async (req, res) => {
  try {
    const { id } = req.params;
    const adminId = req.user?.id;
     if (!["admin", "manager"].includes(req.user.role)) {
    return res.status(403).json({ success: false, message: "Not authorized" });
  }

    if (!adminId) {
      return res.status(401).json({ success: false, message: "Unauthorized: Admin login required" });
    }

    const socialMedia = await SocialMedia.findById(id);
    if (!socialMedia) {
      return res.status(404).json({ success: false, message: "SocialMedia status not found" });
    }

    if (socialMedia.isApproved) {
      return res.status(400).json({ success: false, message: "Already approved. Cannot reject." });
    }

    if (socialMedia.isRejected) {
      return res.status(400).json({ success: false, message: "Already rejected." });
    }

    if (socialMedia.status !== "pending") {
    return res.status(400).json({ success: false, message: `Already ${socialMedia.status}` });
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

    if (socialMedia.checkDeparment !== managerDept.DepartmentName) {
      return res.status(403).json({
        success: false,
        message:
          "Managers can only reject social media within their own department",
      });
    }
  }


    // ❌ Reject logic
    socialMedia.pendingViewCount = 0; // don't add to main count
    socialMedia.isRejected = true;
    socialMedia.status = "rejected"; 
    socialMedia.rejectedBy = adminId;
    socialMedia.rejectedDate = new Date();

    const updatedSocialMedia = await socialMedia.save();

    res.status(200).json({
      success: true,
      message: "SocialMedia status rejected successfully",
      data: updatedSocialMedia,
    });
  } catch (error) {
    console.error("Error rejecting SocialMedia status:", error);
    res.status(500).json({ success: false, message: error.message || "Server Error" });
  }
};

const getAllSocialMedia = async (req, res) => {
  try {
    const data = await SocialMedia.aggregate([
      // 1️⃣ Only pending statuses
      {
        $match: { status: "pending" }
      },
      // 2️⃣ Join with User collection to get requestedBy user details
      {
        $lookup: {
          from: "users", // ✅ collection name in MongoDB (should be lowercase plural of model name)
          localField: "requestedBy",
          foreignField: "_id",
          as: "requestedUser"
        }
      },
      // 3️⃣ Unwind the requestedUser array to make it an object
      {
        $unwind: {
          path: "$requestedUser",
          preserveNullAndEmptyArrays: true
        }
      },
      // 4️⃣ Sort newest first
      {
        $sort: { createdAt: -1 }
      },
      // 5️⃣ Project only the fields you need
      {
        $project: {
          _id: 1,
          socialMedia: 1,
          statusHeading: 1,
          viewCount: 1,
          pendingViewCount: 1,
          statusPostDate: 1,
          screenshot: 1,
          status: 1,
          formattedDate: 1,
          createdAt: 1,
          updatedAt: 1,
          "requestedUser._id": 1,
          "requestedUser.userName": 1
         
        }
      }
    ]);

    res.status(200).json({
      success: true,
      message: "Pending social media statuses fetched successfully",
      data
    });
  } catch (error) {
    console.error("Error fetching pending social media statuses:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};




const getSocialMediaById = async (req, res) => {
  try {
    const { id } = req.params;

    
    const data = await SocialMedia.findById(id)
      .populate({
        path: "requestedBy",
        select: "userName DateofBirth phoneNo email role departmentId",
        populate: { 
          path: "departmentId", 
          select: "DepartmentName" 
        }
      });
    if (!data) {
      return res.status(404).json({ success: false, message: "Social media status not found" });
    }

    res.status(200).json({
      success: true,
      message: "Social media status fetched successfully",
      data,
    });
  } catch (error) {
    console.error("Error fetching social media status by ID:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};


const deleteSocialMediaById = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await SocialMedia.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Social media status not found" });
    }

    res.status(200).json({
      success: true,
      message: "Social media status deleted successfully",
      data: deleted,
    });
  } catch (error) {
    console.error("Error deleting social media status by ID:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};






module.exports = {
  createSocialMedia,
  getAllSocialMedia,
  getSocialMediaById,
  deleteSocialMediaById,
  approveSocialMedia,
  rejectSocialMedia
}