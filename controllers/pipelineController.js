const pipeline = require("../models/pipelineModel");
const User = require("../models/userModels");
const patient = require("../models/caseReferralModel");
const { default: mongoose } = require("mongoose");
const Notification = require("../models/notificationModel");
const OneSignalService = require("../utils/commonFunction");
// const createPipeline = async (req, res) => {
//   try {
//     const { Date, Notes, departmentId, currentDoctorId, patientId } = req.body;

//     const newPipeline = new CaseReferral({
//       Date,
//       Notes,
//       departmentId,
//       currentDoctorId,
//       patientId
//     });

//     const savedPipeline = await newPipeline.save();

//     await patient.findByIdAndUpdate(
//       patientId,
//       { currentDoctorId: currentDoctorId},
//       { new: true }
//     );

//     res.status(201).json({
//       message: "Pipeline created & CaseReferral updated with current doctor",
//       data: savedPipeline
//     });

//   } catch (err) {
//     console.error("Error creating pipeline:", err);
//     res.status(500).json({ message: "Error creating pipeline", error: err.message });
//   }
// };

const createPipeline = async (req, res) => {
  try {
    console.log("Logged in doctor:", req.user?._id);
    const { Date, Notes, departmentId, currentDoctorId, patientId } = req.body;
    if (req.user._id.toString() === currentDoctorId.toString()) {
      return res.status(400).json({
        message: "You cannot refer a patient to yourself.",
      });
    }
    // 1️⃣ Check if patient status is "close"
    const existingPatient = await patient.findById(patientId);

    if (!existingPatient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    if (existingPatient.status === "close") {
      return res.status(400).json({
        message: "This patient case is closed. Cannot refer.",
      });
    }

    // 2️⃣ Create new pipeline
    const newPipeline = new pipeline({
      Date,
      Notes,
      departmentId,
      currentDoctorId,
      patientId,
    });

    

    const savedPipeline = await newPipeline.save();

    await patient.findByIdAndUpdate(
      patientId,
      {
        referalView: false,
        currentDoctorId: currentDoctorId,
        previousDoctorId: new mongoose.Types.ObjectId(req.user._id),
      },
      { new: true }
    );

  // 4️⃣ Send notification to current doctor
    const previousDoctor = await User.findById(req.user._id);
    const currentDoctor = await User.findById(currentDoctorId);

    if (currentDoctor && previousDoctor) {
      const heading = "👨‍⚕️ New Patient Referral Received";
      const message = `The patient has been referred to you by Dr. ${previousDoctor.userName}.`;

      try {
        // ✅ Push notification via OneSignal
        await OneSignalService.sendToUsers(currentDoctor._id.toString(), message, heading, {
          type: "patient_referral",
          patientId: patientId.toString(),
          referredBy: previousDoctor._id.toString(),
        });

        // ✅ Store notification in DB
        await Notification.create({
          title: heading,
          body: message,
          userId: currentDoctor._id,
        });

        console.log("✅ Notification sent to:", currentDoctor.userName);
      } catch (err) {
        console.error("❌ Failed to send referral notification:", err.message);
      }
    }


    res.status(201).json({
      message: "Pipeline created & CaseReferral updated with current doctor and notify to current doctor",
      data: savedPipeline,
    });
  } catch (err) {
    console.error("Error creating pipeline:", err);
    res
      .status(500)
      .json({ message: "Error creating pipeline", error: err.message });
  }
};

// web
// const createPipeline = async (req, res) => {
//   try {
//     const newPipeline = new CaseReferral({
//       Date: req.body.Date,
//       Notes: req.body.Notes,
//       departmentId: req.body.departmentId,
//       currentDoctorId: req.body.currentDoctorId,
//       patientId: req.body.patientId

//     });

//     const savedPipeline = await newPipeline.save();

//     res.status(201).json({ message: "Pipeline created", data: savedPipeline });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Error creating pipeline", error: err.message });
//   }
// };

// const getReferralByPatientId = async (req, res) => {
//   try {
//     const patientId = req.params.patientId;

//     const referrals = await CaseReferral.find({ patientId })
//       .populate("departmentId")
//       .populate("patientId")
//       .populate("currentDoctorId");

//     if (!referrals || referrals.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "No referral found for this patient ID",
//       });
//     }

//     res.status(200).json({ success: true, data: referrals });
//   } catch (error) {
//     console.error("Error fetching referral:", error.message);
//     res.status(500).json({ success: false, message: "Server Error" });
//   }
// };

// for admin
const getReferralByPatientId = async (req, res) => {
  try {
    const patientId = req.params.patientId;

    const referrals = await pipeline
      .find({ patientId })
      .populate("departmentId")
      .populate("patientId")
      .populate("currentDoctorId");

    if (!referrals || referrals.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No referral found for this patient ID",
      });
    }

    // Get ReferencePhone from patient object
    const referencePhone = referrals[0]?.patientId?.ReferencePhone;

    let refUser = null;

    if (referencePhone) {
      refUser = await User.findOne({ phoneNo: referencePhone })
        .select("-password")
        .populate("departmentId");
    }

    res.status(200).json({
      success: true,
      data: referrals,
      referenceUser: refUser || null,
    });
  } catch (error) {
    console.error("Error fetching referral:", error.message);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// for mobile
const getReferralByPatientIdByMobile = async (req, res) => {
  try {
    const patientId = req.params.patientId;

    const referrals = await pipeline
      .find({ patientId })
      .populate("departmentId")
      .populate({
        path: "currentDoctorId",
        select: "userName",
      });

    if (!referrals || referrals.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No referral found for this patient ID",
      });
    }

    const patientInfo = await patient
      .findById(patientId)
      .select("-password")
      .populate("departmentId");

    const referencePhone = patientInfo?.ReferencePhone;
    let referenceUser = null;

    if (referencePhone) {
      referenceUser = await User.findOne({ phoneNo: referencePhone })
        .select("userName")
        .select(" image_url")
        .select("role")
        .populate("departmentId");
    }

    res.status(200).json({
      success: true,
      data: referrals,
      patientInfo: patientInfo || null,
      referenceUser: referenceUser || null,
    });
  } catch (error) {
    console.error("Error fetching referral:", error.message);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

module.exports = {
  createPipeline,
  getReferralByPatientId,
  getReferralByPatientIdByMobile,
};
