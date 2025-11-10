const Whatsapp = require("../models/whatsappModel");
const User = require("../models/userModels");
// const createWhatsapp = async (req, res) => {
//   try {
//     const {  statusHeading, statusPostDate, viewCount } = req.body;
//     const screenshot = req.screenshotUrl || null;

//     // Validation
//     if ( !statusHeading || !statusPostDate || !viewCount) {
//       return res.status(400).json({
//         success: false,
//         message: "All fields are required",
//       });
//     }


// let day, month, year;

// if (statusPostDate.includes("-")) {
//   const parts = statusPostDate.split("-");
//   if (parts[0].length === 4) {
//     // YYYY-M-D or YYYY-MM-DD
//     year = parts[0].padStart(4, "0");
//     month = parts[1].padStart(2, "0");
//     day = parts[2].padStart(2, "0");
//   } else {
//     // D-M-YYYY or DD-MM-YYYY
//     day = parts[0].padStart(2, "0");
//     month = parts[1].padStart(2, "0");
//     year = parts[2].padStart(4, "0");
//   }
// } else {
//   return res.status(400).json({
//     success: false,
//     message: "Invalid date format!",
//   });
// }

// // ✅ formatted string
// const formattedDateStr = `${day}-${month}-${year}`; 

//     const formattedDate = new Date(formattedDateStr);

//     if (isNaN(formattedDate.getTime())) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid date value!",
//       });
//     }
//  const formattedStatusDate = new Intl.DateTimeFormat("en-GB", {
//       day: "2-digit",
//       month: "short",
//       year: "numeric",
//     }).format(formattedDate);
//     const newWhatsapp = new Whatsapp({

//       statusHeading,
//       statusPostDate: formattedDateStr,
//       viewCount,
//       screenshot,
//       formattedDate:formattedStatusDate

//     });

//     const savedData = await newWhatsapp.save();


//     res.status(201).json({
//       success: true,
//       message: "Whatsapp status created successfully",
//       data: savedData,
//     });
//   } catch (error) {
//     console.error("Error creating Whatsapp status:", error);
//     res.status(500).json({
//       success: false,
//       message: error.message || "Server Error",
//     });
//   }
// };
const createWhatsapp = async (req, res) => {
  try {
    const { statusHeading, statusPostDate, viewCount } = req.body;
    const screenshot = req.screenshotUrl || null;

    const requestedBy = req.user?.id;
    if (!requestedBy) {
      return res.status(401).json({ success: false, message: "Unauthorized: Login required" });
    }

    if (!statusHeading || !statusPostDate || !viewCount ||!screenshot) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }
    // 🟢 Step 1: Get today's date (start & end of day)
    const today = new Date();
    today.setHours(0, 0, 0, 0); // start of today
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1); // start of next day

    // 🟢 Step 2: Check if user already created one today
    const existingWhatsapp = await Whatsapp.findOne({
      requestedBy,
      createdAt: { $gte: today, $lt: tomorrow }
    });

    if (existingWhatsapp) {
      return res.status(400).json({
        success: false,
        message: "You can create only one WhatsApp status per day"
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

    const newWhatsapp = new Whatsapp({
      statusHeading,
      statusPostDate: storedDateStr,
      formattedDate: formattedStatusDate,
      screenshot,
      requestedBy,
      isApproved: false,
      pendingViewCount: viewCount || 0,
      viewCount: 0
    });

    const savedData = await newWhatsapp.save();

    res.status(201).json({
      success: true,
      message: "Whatsapp status created successfully and sent for admin approval",
      data: savedData,
    });
  } catch (error) {
    console.error("Error creating Whatsapp status:", error);
    res.status(500).json({ success: false, message: error.message || "Server Error" });
  }
};



const approveWhatsapp = async (req, res) => {
  try {
    const { id } = req.params;
    const adminId = req.user?.id;

    const whatsapp = await Whatsapp.findById(id);
    if (!whatsapp) {
      return res.status(404).json({ success: false, message: "Whatsapp status not found" });
    }

    if (whatsapp.isApproved) {
      return res.status(400).json({ success: false, message: "Already approved" });
    }
    if (whatsapp.isRejected) {
      return res.status(400).json({ success: false, message: "Already reject. Cannot approve." });
    }
    const addCount = Number(whatsapp.pendingViewCount || 0);
    const requestedBy = whatsapp.requestedBy;

    whatsapp.viewCount += addCount;
    whatsapp.pendingViewCount = 0;
    whatsapp.isApproved = true;
    whatsapp.approvedBy = adminId;
    whatsapp.approvedDate = new Date();

    const updatedWhatsapp = await whatsapp.save();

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
      message: "Whatsapp status approved successfully",
      data: {
        whatsapp: updatedWhatsapp,
        updatedUser,
      },
    });
  } catch (error) {
    console.error("Error approving Whatsapp status:", error);
    res.status(500).json({ success: false, message: error.message || "Server Error" });
  }
};





const rejectWhatsapp = async (req, res) => {
  try {
    const { id } = req.params;
    const adminId = req.user?.id;

    if (!adminId) {
      return res.status(401).json({ success: false, message: "Unauthorized: Admin login required" });
    }

    const whatsapp = await Whatsapp.findById(id);
    if (!whatsapp) {
      return res.status(404).json({ success: false, message: "Whatsapp status not found" });
    }

    if (whatsapp.isApproved) {
      return res.status(400).json({ success: false, message: "Already approved. Cannot reject." });
    }

    if (whatsapp.isRejected) {
      return res.status(400).json({ success: false, message: "Already rejected." });
    }

    // ❌ Reject logic
    whatsapp.pendingViewCount = 0; // don't add to main count
    whatsapp.isRejected = true;
    whatsapp.rejectedBy = adminId;
    whatsapp.rejectedDate = new Date();

    const updatedWhatsapp = await whatsapp.save();

    res.status(200).json({
      success: true,
      message: "Whatsapp status rejected successfully",
      data: updatedWhatsapp,
    });
  } catch (error) {
    console.error("Error rejecting Whatsapp status:", error);
    res.status(500).json({ success: false, message: error.message || "Server Error" });
  }
};



const getAllWhatsapp = async (req, res) => {
  try {
    const data = await Whatsapp.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      message: "All Whatsapp statuses fetched successfully",
      data,
    });
  } catch (error) {
    console.error("Error fetching Whatsapp statuses:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};


const getWhatsappById = async (req, res) => {
  try {
    const { id } = req.params;

    const data = await Whatsapp.findById(id);
    if (!data) {
      return res.status(404).json({ success: false, message: "Whatsapp status not found" });
    }

    res.status(200).json({
      success: true,
      message: "Whatsapp status fetched successfully",
      data,
    });
  } catch (error) {
    console.error("Error fetching Whatsapp status by ID:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};


const deleteWhatsappById = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Whatsapp.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Whatsapp status not found" });
    }

    res.status(200).json({
      success: true,
      message: "Whatsapp status deleted successfully",
      data: deleted,
    });
  } catch (error) {
    console.error("Error deleting Whatsapp status by ID:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};






module.exports = {
  createWhatsapp,
  getAllWhatsapp,
  getWhatsappById,
  deleteWhatsappById,
  approveWhatsapp,
  rejectWhatsapp

}