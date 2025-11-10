// const cron = require("node-cron");
// const User = require("../models/userModels");
// const DepartmentCountModel = require("../models/departmentCountModel");
// // Runs at 00:00 on the 1st of every month
// cron.schedule("0 0 1 * *", async () => {
//   try {
//     await User.updateMany({}, { totalLeaves: 5,
// totalViewCount:0 });
//    console.log("✅ All users' totalLeaves reset to 5 and totalViewCount reset to 0");
//      // ✅ Reset department counts
//     await DepartmentCountModel.updateMany({}, { DeparmentCount: 0 });
//     console.log("✅ All departments' counts reset to 0 for new month");
//   } catch (error) {
//     console.error("❌ Failed to reset leaves:", error.message);
//   }
// });

// "*/10 * * * * *"

const cron = require("node-cron");
const User = require("../models/userModels");
const DepartmentCountModel = require("../models/departmentCountModel");
const LeastDepartmentModel = require("../models/leastDepartmentModel");
// Runs at 00:00 on the 1st of every month
cron.schedule("0 0 1 * *", async () => {
  try {
await User.updateMany({}, { 
  $set: { totalLeaves: 5, totalViewCount: 0 } 
});

    // ✅ Fetch department counts before resetting
    const departments = await DepartmentCountModel.find({});
    if (departments.length > 0) {
      const saveData = departments.map((dept) => ({
        departmentId: dept.departmentId,
        Count: dept.DeparmentCount,
      }));

      // ✅ Save all department counts to LeastDepartmentModel
    await LeastDepartmentModel.insertMany(saveData);
      console.log("✅ Saved old department counts to LeastDepartment collection");
    } else {
      console.log("⚠️ No department counts found to save.");
    }

     // ✅ Reset department counts
    await DepartmentCountModel.updateMany({}, { $set: { DeparmentCount: 0 } });
    console.log("✅ All departments' counts reset to 0 for new month");
  } catch (error) {
    console.error("❌ Failed to reset leaves:", error.message);
  }
});