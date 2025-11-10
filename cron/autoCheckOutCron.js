const cron = require("node-cron");
const CheckInOut = require("../models/checkIncheckOutModel");

// Run every 30 minutes


cron.schedule("*/30 * * * *", async () => {
  

  const now = new Date();

  try {
    const records = await CheckInOut.find({ status: "checked-in" });

    for (const record of records) {
      const checkInTime = new Date(record.checkInTime);
      const hoursPassed = (now - checkInTime) / (1000 * 60 * 60); 

      if (hoursPassed >= 8) {
        record.status = "checked-out";
        record.checkOutTime = now;
        record.type = "auto";
        await record.save();
      
      }
    }
  } catch (err) {
    console.error("❌ Cron error:", err.message);
  }
});


//  cron.schedule("*/2 * * * *", async () => {
//   console.log("⏰ Cron running to auto-checkout...");

//   const now = new Date();

//   try {
//     const records = await CheckInOut.find({ status: "checked-in" });

//     for (const record of records) {
//       const checkInTime = new Date(record.checkInTime);
//       const minutesPassed = (now - checkInTime) / (1000 * 60); // ms to minutes

//       if (minutesPassed >= 5) {
//         record.status = "checked-out";
//         record.checkOutTime = now;
//          record.type = "auto";
//         await record.save();
//         console.log(`✅ Auto checked-out for userId: ${record.userId}`);
//       }
//     }
//   } catch (err) {
//     console.error("❌ Cron error:", err.message);
//   }
// });