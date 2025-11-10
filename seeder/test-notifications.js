// const oneSignalService = require("../utils/commonFunction");

// async function testAll() {
//   console.log('Testing OneSignal Service...');
  
//   await oneSignalService.sendToUsers(
//     '68cce2ad6f0bd0007061d9d6',
//     'Test notification from your app!',
//     'Test Message'
//   );
  
//   console.log('All tests completed!');
// }

// testAll();

require("dotenv").config();
const oneSignalService = require("../utils/commonFunction");

(async () => {
  try {
    console.log("🚀 Sending Live Push Notification...");

    const userId = currentDoctorId; 
    const heading = "New Patient Assigned";
    const message = "A new patient has been assigned to you. Please review the details in your dashboard.";

    const response = await oneSignalService.sendToUsers(
      userId,
      message,
      heading,
      { url: "https://bharathihospital.in/dashboard" } 
    );

    console.log("✅ Push Notification Sent Successfully!");
    console.log("📩 Response:", response);
  } catch (error) {
    console.error("❌ Error while sending notification:", error.message);
  }
})();
