const asyncHandler = require("../utils/asyncHandler");
const ErrorHandler = require("../utils/ErrorHandler");
const User = require("../models/userModels");
const bcrypt = require("bcrypt");
const createJwt = require("../utils/jwt");
const DepartmentModel = require("../models/departmentModel");
const LeastDepartmentModel = require("../models/leastDepartmentModel");
const mongoose = require("mongoose");

// create department

exports.CreateDepartment = asyncHandler(async (req, res, next) => {
  const { name } = req.body;

  const existedepartment = await DepartmentModel.findOne({
    DepartmentName: name,
  });

  if (existedepartment) {
    return next(new ErrorHandler("Department Already Existed", 401));
  }
  const newDepartment = await DepartmentModel.create({
    DepartmentName: name,
  });
  res.status(201).json({
    success: true,
    newDepartment,
  });
});


// update department

exports.updateDepartment = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { name } = req.body;

  const existDepartment = await DepartmentModel.findById(id);

  if (!existDepartment) {
    return next(new ErrorHandler("Department Not Found", 401));
  }
  const department = await DepartmentModel.findByIdAndUpdate(
    id,
    { DepartmentName: name },
    { new: true }
  );
  res.status(200).json({
    success: true,
    department,
  });
});

// get all department

exports.getAllDepartment = asyncHandler(async (req, res, next) => {
  const department = await DepartmentModel.find();
  res.status(200).json({
    success: true,
    department,
  });
});

exports.getDoctorsByDepartmentId = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({ success: false, message: "Department ID is required" });
  }

  const department = await DepartmentModel.findById(id);
  if (!department) {
    return res.status(404).json({ success: false, message: "Department not found" });
  }

  const doctors = await User.find(
    { departmentId: id, role: "doctor" },
    { _id: 1, userName: 1, image_url: 1 }
  ).sort({ createdAt: -1 });

  res.json({
    success: true,
    doctors: doctors
  });
});


// least deparment




exports.getLeastDepartments = async (req, res) => {
  try {
    const now = new Date();

    // ✅ 1. Calculate previous month range
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    console.log("🔎 Date Range:", startOfLastMonth, "➡", endOfLastMonth);

    // ✅ 2. Aggregation pipeline
    const leastDepartments = await LeastDepartmentModel.aggregate([
      {
        $match: {
          createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth },
        },
      },
      {
        $sort: { Count: 1 }, // lowest count first
      },
      {
        $limit: 5, // pick only 5 lowest
      },
      {
        $lookup: {
          from: "departments", // collection name
          localField: "departmentId",
          foreignField: "_id",
          as: "departmentDetails",
        },
      },
      {
        $unwind: {
          path: "$departmentDetails",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 1,
          departmentId: 1,
          Count: 1,
          DepartmentName: "$departmentDetails.DepartmentName", // ✅ FIXED HERE
        },
      },
    ]);

    if (leastDepartments.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No department counts found for last month",
      });
    }

    res.status(200).json({
      success: true,
      data: leastDepartments,
    });
  } catch (error) {
    console.error("❌ Failed to fetch least departments:", error.message);
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};



// least deparment


// get single department

exports.getSingleDepartment = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const department = await DepartmentModel.findById(id);
  res.status(200).json({
    success: true,
    department,
  });
});


// delete department

exports.deleteDepartment = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const department = await DepartmentModel.findByIdAndDelete(id);
  res.status(200).json({
    success: true,
    department,
  });
})



