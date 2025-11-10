// // cron/markAbsent.js
// const cron = require("node-cron");
// const User = require("../models/User");
// const Attendance = require("../models/Attendance");

// // ✅ Utility function for IST start of day
// function getISTStartOfDay(date = new Date()) {
//   const istOffset = 5.5 * 60 * 60 * 1000; // IST offset in ms
//   const utcDate = new Date(date.getTime() + istOffset);
//   const yyyy = utcDate.getUTCFullYear();
//   const mm = utcDate.getUTCMonth();
//   const dd = utcDate.getUTCDate();
//   return new Date(Date.UTC(yyyy, mm, dd));
// }

// // ✅ Run everyday at 12:00 AM IST
// cron.schedule("0 0 * * *", async () => {
//   try {
//     const todayStart = getISTStartOfDay();
//     const todayEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);

//     // ✅ get all active users (any role)
//     const allUsers = await User.find({ isDeleted: false, isBlocked: false });

//     for (let user of allUsers) {
//       const alreadyMarked = await Attendance.findOne({
//         currentDoctorId: user._id,
//         date: { $gte: todayStart, $lt: todayEnd }
//       });

//       // ✅ If no check-in found, mark Absent
//       if (!alreadyMarked) {
//         await Attendance.create({
//           currentDoctorId: user._id,
//           date: todayStart,
//           status: "Absent"
//         });
//       }
//     }

//     console.log("✅ Absent marked for all users who didn’t check-in");
//   } catch (err) {
//     console.error("❌ Cron error:", err);
//   }
// });





const cron = require("node-cron");
const User = require("../models/userModels");
const Attendance = require("../models/attendanceModel");

function getISTStartOfDay(date = new Date()) {
  const istOffset = 5.5 * 60 * 60 * 1000;
  const utcDate = new Date(date.getTime() + istOffset);
  const yyyy = utcDate.getUTCFullYear();
  const mm = utcDate.getUTCMonth();
  const dd = utcDate.getUTCDate();
  return new Date(Date.UTC(yyyy, mm, dd));
}

cron.schedule("0 0 * * *", async () => {
  try {
    console.log("⏳ Mark Absent Cron Triggered at", new Date().toISOString());

    // ✅ Get yesterday's date (in IST)
    const todayStart = getISTStartOfDay();
    const yesterdayStart = new Date(todayStart.getTime() - 24 * 60 * 60 * 1000);
    const yesterdayEnd = todayStart; // end of yesterday is start of today

    // ✅ Get all active users
    const allUsers = await User.find({ isDeleted: false, isBlocked: false }).select("_id");
    const userIds = allUsers.map(u => u._id);

    // ✅ Find who attended yesterday
    const yesterdaysAttendance = await Attendance.find({
      currentDoctorId: { $in: userIds },
      date: { $gte: yesterdayStart, $lt: yesterdayEnd }
    }).select("currentDoctorId");

    const attendedSet = new Set(yesterdaysAttendance.map(a => a.currentDoctorId.toString()));

    // ✅ Get users who did NOT attend yesterday
    const absentees = userIds.filter(id => !attendedSet.has(id.toString()));

    if (absentees.length > 0) {
      const absentDocs = absentees.map(id => ({
        currentDoctorId: id,
        date: yesterdayStart, // ✅ Mark absent FOR YESTERDAY
        status: "Absent"
      }));
      await Attendance.insertMany(absentDocs);
      console.log(`✅ Marked ${absentDocs.length} users as Absent for ${yesterdayStart.toISOString().split("T")[0]}`);
    } else {
      console.log("✅ Everyone attended yesterday, no Absents created");
    }

  } catch (err) {
    console.error("❌ Mark Absent Cron Error:", err);
  }
}, {
  timezone: "Asia/Kolkata"
});
