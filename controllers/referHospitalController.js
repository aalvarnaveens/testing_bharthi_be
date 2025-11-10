const RefreHospital = require("../models/referHospitalModel");
const Pipeline = require("../models/pipelineModel");
const User = require("../models/userModels");
const caseReferral = require("../models/caseReferralModel");
const { id } = require("../validators/userBlockJoi");


// exports.createRefreHospital = async (req, res) => {
//   try {

//     // destructure fields from req.body
//     const { hopitalName, Date, notes, patientId, currentDoctorId } = req.body;

//     // validate required fields
//     if (!hopitalName || !Date || !patientId || !currentDoctorId) {
//       return res.status(400).json({ message: "Required fields missing" });
//     }

//     // create hospital record
//     const hospital = await RefreHospital.create({
//       hopitalName,
//       Date,
//       notes,
//       patientId,
//       currentDoctorId
//     });
   


//     const doctor = await User.findById(hospital.currentDoctorId).select("departmentId");

//     if (!doctor) {
//       return res.status(404).json({ message: "Doctor not found for currentDoctorId" });
//     }

//     const now = new Date();
//     const formattedDate = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;


//     await Pipeline.create({
//       Date: formattedDate,
//       Notes: hospital.notes || "",
//       departmentId: doctor.departmentId,
//       patientId: req.body.patientId,
//       currentDoctorId: hospital.currentDoctorId,
//       hospitalName: hospital.hospitalName,
//       type: "higher-center-referral"
//     });
//     await caseReferral.findByIdAndUpdate(
//       { patientId: req.body.patientId },
//       { $set: { status: "close" } },
//       { new: true }
//     );

//     const hospitalWithDept = hospital.toObject();
//     hospitalWithDept.departmentId = doctor.departmentId;

//     res.status(201).json({
//       message: "Created and pipeline updated with doctor's department",
//       data: hospitalWithDept
//     });

//   } catch (err) {
//     console.error("Error creating referral hospital:", err);
//     res.status(400).json({ message: "Error creating", error: err.message });
//   }
// };

exports.createRefreHospital = async (req, res) => {
  try {
    // destructure fields from req.body
    const { hospitalName, referralDate, notes, patientId, currentDoctorId } = req.body;

    // validate required fields
    if (!hospitalName || !referralDate || !patientId || !currentDoctorId) {
      return res.status(400).json({ message: "Required fields missing" });
    }
     const referral = await caseReferral.findById(patientId);
    if (!referral) {
      return res.status(404).json({ message: "CaseReferral not found for given patientId" });
    }

    if (referral.status === "close") {
      return res.status(400).json({ message: "Patient already closed, so you cannot refer hospital" });
    }

 

    // create hospital record
    const hospital = await RefreHospital.create({
      hospitalName,
      Date: referralDate, // save into your schema as Date field
      notes,
      patientId,
      currentDoctorId
    });

    const doctor = await User.findById(hospital.currentDoctorId).select("departmentId");
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found for currentDoctorId" });
    }

    const now = new Date();
    const formattedDate = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;

    await Pipeline.create({
      Date: formattedDate,
      Notes: hospital.notes || "",
      departmentId: doctor.departmentId,
      patientId,
      currentDoctorId: hospital.currentDoctorId,
      hospitalName: hospital.hospitalName,
      type: "higher-center-referral"
    });
 console.log(patientId);
    await caseReferral.findByIdAndUpdate(
     
      
      {  _id:patientId },
      { $set: { status: "close" } },
      { new: true }
    );

    const hospitalWithDept = hospital.toObject();
    hospitalWithDept.departmentId = doctor.departmentId;

    res.status(201).json({
      message: "Created and pipeline updated with doctor's department",
      data: hospitalWithDept
    });

  } catch (err) {
    console.error("Error creating referral hospital:", err);
    res.status(400).json({ message: "Error creating", error: err.message });
  }
};


exports.getAllRefreHospitals = async (req, res) => {
  try {
    const hospitals = await RefreHospital.find()
      .populate("patientId")
      .populate("currentDoctorId");
    res.status(200).json({ data: hospitals });
  } catch (err) {
    res.status(500).json({ message: "Error fetching", error: err.message });
  }
};

exports.getRefreHospitalById = async (req, res) => {
  try {
    const { id } = req.params;  // 🌟 id from params

    const hospital = await RefreHospital.findById(id)
      .populate("patientId")
      .populate("currentDoctorId");

    if (!hospital) {
      return res.status(404).json({ message: "No hospital referral found with this ID" });
    }

    res.status(200).json({ data: hospital });
  } catch (err) {
    res.status(500).json({ message: "Error fetching referral", error: err.message });
  }
};


exports.updateRefreHospitalById = async (req, res) => {
  try {
    const hospital = await RefreHospital.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!hospital) {
      return res.status(404).json({ message: "Not found" });
    }
    res.status(200).json({ message: "Updated", data: hospital });
  } catch (err) {
    res.status(400).json({ message: "Error updating", error: err.message });
  }
};


exports.deleteRefreHospitalById = async (req, res) => {
  try {
    const hospital = await RefreHospital.findByIdAndDelete(req.params.id);
    if (!hospital) {
      return res.status(404).json({ message: "Not found" });
    }
    res.status(200).json({ message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting", error: err.message });
  }
};
