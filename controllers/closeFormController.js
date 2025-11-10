
const CaseClose = require("../models/closeFormModel");
const Pipeline = require("../models/pipelineModel")
const CaseReferral = require("../models/caseReferralModel"); 
const caseReferral = require("../models/caseReferralModel");
const Notification = require("../models/notificationModel");
const OneSignalService = require("../utils/commonFunction");




exports.createCaseClose = async (req, res) => {
  try {
    console.log(req.body);

    const { caseClosestatus, currentDoctorId, departmentId, patientId, notes } = req.body;

    // 🔹 Step 1: Basic validation
    if (!caseClosestatus || !notes || !currentDoctorId || !departmentId || !patientId) {
      return res.status(400).json({ 
        success: false,
        message: "Required fields missing. Please provide all required details." 
      });
    }

    // 🔹 Step 2: Check if patient/referral exists
    const referralstatus = await CaseReferral.findById(patientId);
    if (!referralstatus) {
      return res.status(404).json({
        success: false,
        message: "No referral found for the provided patient ID."
      });
    }

    // 🔹 Step 3: Prevent duplicate close/discharge
    if (referralstatus.status === "ipDishcharge" || referralstatus.status === "close") {
      return res.status(400).json({
        success: false,
        message: `This case is already marked as '${referralstatus.status}'.`
      });
    }

    // 🔹 Step 4: Create CaseClose record
    const caseCloseRecord = await CaseClose.create({
      caseClosestatus,
      currentDoctorId,
      departmentId,
      patientId,
      Notes: notes
    });

    // 🔹 Step 5: Update Referral Status
    const referralStatus = caseClosestatus === "IP Discharge" ? "ipDishcharge" : "close";

    const referralUpdate = await CaseReferral.findByIdAndUpdate(
      patientId,
      { status: referralStatus },
      { new: true }
    );

    // (This check will almost never fail since we already verified referral exists)
    if (!referralUpdate) {
      return res.status(404).json({ 
        success: false,
        message: "Failed to update referral status."
      });
    }

    // 🔹 Step 6: Log to Pipeline
    const pipelineRecord = await Pipeline.create({
      Date: new Date().toISOString(),
      Notes: notes || "",
      currentDoctorId,
      departmentId,
      patientId,
      caseClosestatus
    });

       // 🔹 Step 7: Send notification to original referrer (createdBy)
   
// if (referralstatus.createdBy) {
//   const createdByUser = await User.findById(referralstatus.createdBy);
//   const currentDoctor = await User.findById(currentDoctorId);

//   if (createdByUser && currentDoctor) {
//     const heading = "🏁 Patient Case Update";
//     const message = `The patient you referred has been marked as '${caseClosestatus}' by Dr. ${currentDoctor.userName}.`;

//     try {
//       await OneSignalService.sendToUsers(createdByUser._id.toString(), message, heading, {
//         type: "case_close_update",
//         patientId: patientId.toString(),
//         caseStatus: caseClosestatus,
//       });

//       await Notification.create({
//         title: heading,
//         body: message,
//         userId: createdByUser._id,
//       });

//       console.log(`✅ Notification sent to: ${createdByUser.userName}`);
//     } catch (err) {
//       console.error("❌ Failed to send case close notification:", err.message);
//     }
//   }
// }



    // 🔹 Step 7: Success response
    res.status(201).json({
      success: true,
      message: `Case marked as '${caseClosestatus}' and notification sent.`,
      caseClose: caseCloseRecord,
      updatedReferral: referralUpdate,
      pipeline: pipelineRecord
    });

  } catch (error) {
    console.error("Error closing case:", error);
    res.status(500).json({ 
      success: false,
      message: "An unexpected server error occurred while closing the case.",
      error: error.message 
    });
  }
};
