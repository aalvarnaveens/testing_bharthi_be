const mongoose = require("mongoose");
const Attendance = require("../models/attendanceModel");
const CheckInOut = require("../models/checkIncheckOutModel");
const asyncHandler = require("../utils/asyncHandler");
const { getWeekRange } = require("../utils/getWeekRange");

function formatDate(d) {
  return d.toISOString().split("T")[0]; // YYYY-MM-DD
}

function formatDuration(ms) {
  const totalMinutes = Math.floor(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}:${minutes.toString().padStart(2, "0")} hrs`;
}

exports.getUserAttendance = asyncHandler(async (req, res, next) => {
  const { employeeId } = req.params;
  const objectId = new mongoose.Types.ObjectId(employeeId);

  const today = new Date();

  // ✅ Get first and last day of the current month
  const start = new Date(today.getFullYear(), today.getMonth(), 1); // 1st day
  const end = new Date(today.getFullYear(), today.getMonth() + 1, 0); // last day
  end.setHours(23, 59, 59, 999);

  // Get monthly attendance
  const records = await Attendance.find({
    employeeId: objectId,
    date: { $gte: start, $lte: end },
  });

  const attendanceMap = {};
  records.forEach((record) => {
    const key = formatDate(record.date); // "YYYY-MM-DD"
    attendanceMap[key] = record.status;
  });

  const todayDate = new Date();
  todayDate.setHours(0, 0, 0, 0);

  // ✅ Generate all dates for the month
  const dates = [];
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    dates.push(new Date(d));
  }

  const monthlyReport = dates.map((dateObj) => {
    const dateStr = formatDate(dateObj);
    let status = attendanceMap[dateStr];

    if (!status) {
      status = dateObj > todayDate ? "Upcoming" : "Absent";
    }

    return { date: dateStr, status };
  });

  res.json({
    month: monthlyReport,
  });
});








