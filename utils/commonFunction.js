// require('dotenv').config();
// const axios = require("axios");
// console.log("Loaded env from main:", process.env.ONESIGNAL_APP_ID);
// class OneSignalService {
//   constructor() {
//     this.appId = process.env.ONESIGNAL_APP_ID ;
//     this.apiKey = process.env.ONESIGNAL_REST_API_KEY;
//     this.baseURL = "https://onesignal.com/api/v1";
//   }

//   async sendToUsers(userIds, message, heading = null, data = null) {
//     try {
//       const userIdsArray = Array.isArray(userIds) ? userIds : [userIds];

//       // Create tag filters for each user ID
//       const filters = userIdsArray.map((userId) => ({
//         field: "tag",
//         key: "userId",
//         relation: "=",
//         value: userId.toString(),
//       }));

//       const notification = {
//         app_id: this.appId,
//         contents: { en: message },
//         headings: heading ? { en: heading } : undefined,
//         filters: filters,
//         data: data || {},
//         url: data?.url || undefined,
//       };

//       const response = await axios.post(
//         `${this.baseURL}/notifications`,
//         notification,
//         {
//           headers: {
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${this.apiKey}`,
//           },
//         }
//       );
//       console.log(response.data);

//       return response.data;
//     } catch (error) {
//       console.error(
//         "OneSignal API Error:",
//         error.response?.data || error.message
//       );
//       throw error;
//     }
//   }

//   async setUserTag(playerId, userId) {
//     try {
//       const response = await axios.put(
//         `${this.baseURL}/players/${playerId}`,
//         {
//           app_id: this.appId,
//           tags: {
//             user_id: userId.toString(),
//           },
//         },
//         {
//           headers: {
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${this.apiKey}`,
//           },
//         }
//       );

//       return response.data;
//     } catch (error) {
//       console.error(
//         "Error setting user tag:",
//         error.response?.data || error.message
//       );
//       throw error;
//     }
//   }


// }

// module.exports = new OneSignalService();


// fixed without console

// require('dotenv').config();
// const axios = require("axios");

// class OneSignalService {
//   constructor() {
//     this.appId = process.env.ONESIGNAL_APP_ID?.trim();
//     this.apiKey = process.env.ONESIGNAL_REST_API_KEY?.trim();
//     this.baseURL = "https://onesignal.com/api/v1";
//   }

//   // ✅ Send notification to users by userId tag
//  async sendToUsers(userIds, message, heading = null, data = null) {
//   try {
//     const userIdsArray = Array.isArray(userIds) ? userIds : [userIds];
//     console.log("📩 Sending notification to:", userIdsArray);

//     // ✅ Use tags instead of playerId
//     const filters = [];
//     userIdsArray.forEach((id, index) => {
//       if (index > 0) filters.push({ operator: "OR" });
//       filters.push({
//         field: "tag",
//         key: "userId",        
//         relation: "=",
//         value: id.toString(),
//       });
//     });

//     const notification = {
//       app_id: this.appId,
//       contents: { en: message },
//       headings: heading ? { en: heading } : undefined,
//       filters,
//       data: data || {},
//     };

//     const response = await axios.post(
//       `${this.baseURL}/notifications`,
//       notification,
//       {
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Basic ${this.apiKey}`,
//         },
//       }
//     );

//     console.log("✅ Notification sent successfully:", response.data.id);
//     return response.data;

//   } catch (error) {
//     console.error("❌ OneSignal API Error:", error.response?.data || error.message);
//     throw error;
//   }
// }


//   // ✅ Set user tag for playerId (maps player → user)
//   async setUserTag(playerId, userId) {
//     try {
//       const response = await axios.put(
//         `${this.baseURL}/players/${playerId}`,
//         {
//           app_id: this.appId,
//           tags: {
//             userId: userId.toString(),
//           },
//         },
//         {
//           headers: {
//             "Content-Type": "application/json",
//             Authorization: `Basic ${this.apiKey}`,
//           },
//         }
//       );

//       console.log("✅ User tag set successfully:", response.data);
//       return response.data;
//     } catch (error) {
//       console.error("❌ Error setting user tag:", error.response?.data || error.message);
//       throw error;
//     }
//   }
// }


// module.exports = new OneSignalService();







// require("dotenv").config();
// const axios = require("axios");

// class OneSignalService {
//   constructor() {
//     this.appId = process.env.ONESIGNAL_APP_ID?.trim();
//     this.apiKey = process.env.ONESIGNAL_REST_API_KEY?.trim();
//     this.baseURL = "https://onesignal.com/api/v1";
//   }

//   // ✅ Send notification by OneSignal userId tag
//   async sendToUsers(userIds, message, heading = null, data = null) {
//     try {
//       const userIdsArray = Array.isArray(userIds) ? userIds : [userIds];

//       console.log("📩 [OneSignal] Trying to send notification...");
//       console.log("📦 App ID:", this.appId);
//       console.log("🔑 API Key present:", !!this.apiKey);
//       console.log("👥 Target userIds:", userIdsArray);

//       // ✅ Filters for tags
//       const filters = [];
//       userIdsArray.forEach((id, index) => {
//         if (index > 0) filters.push({ operator: "OR" });
//         filters.push({
//           field: "tag",
//           key: "userId",
//           relation: "=",
//           value: id.toString(),
//         });
//       });

//       const notification = {
//         app_id: this.appId,
//         contents: { en: message },
//         headings: heading ? { en: heading } : undefined,
//         filters,
//         data: data || {},
//       };

//       console.log("🚀 Sending payload to OneSignal:");
//       console.log(JSON.stringify(notification, null, 2));

//       const response = await axios.post(
//         `${this.baseURL}/notifications`,
//         notification,
//         {
//           headers: {
//             "Content-Type": "application/json",
//             Authorization: `Basic ${this.apiKey}`,
//           },
//         }
//       );

//       console.log("✅ Notification sent successfully!");
//       console.log("📨 OneSignal Notification ID:", response.data.id);
//       console.log("🧾 Response:", JSON.stringify(response.data, null, 2));

//       return response.data;
//     } catch (error) {
//       console.error("❌ OneSignal API Error");
//       console.error("URL:", `${this.baseURL}/notifications`);
//       console.error("Payload:", JSON.stringify(error.config?.data || {}, null, 2));
//       console.error("Response:", error.response?.data || error.message);
//       throw error;
//     }
//   }

//   // ✅ Tag playerId with userId
//   async setUserTag(playerId, userId) {
//     try {
//       console.log("🏷️ [Tagging] Setting tag for player:", playerId, "→ user:", userId);

//       const response = await axios.put(
//         `${this.baseURL}/players/${playerId}`,
//         {
//           app_id: this.appId,
//           tags: { userId: userId.toString() },
//         },
//         {
//           headers: {
//             "Content-Type": "application/json",
//             Authorization: `Basic ${this.apiKey}`,
//           },
//         }
//       );

//       console.log("✅ User tag set successfully for player:", playerId);
//       console.log("🧾 OneSignal Response:", JSON.stringify(response.data, null, 2));

//       return response.data;
//     } catch (error) {
//       console.error("❌ Error setting user tag");
//       console.error("Player:", playerId);
//       console.error("User:", userId);
//       console.error("Response:", error.response?.data || error.message);
//       throw error;
//     }
//   }
// }

// module.exports = new OneSignalService();

require("dotenv").config();
const axios = require("axios");

class OneSignalService {
  constructor() {
    this.appId = process.env.ONESIGNAL_APP_ID?.trim();
    this.apiKey = process.env.ONESIGNAL_REST_API_KEY?.trim();
    this.baseURL = "https://api.onesignal.com";
  }

  // ✅ Send push to user based on OneSignal User Tag (NEW API)
  async sendToUsers(userId, title, message, data = null) {
    try {
     const payload = {
      app_id: this.appId,
      include_external_user_ids: [userId.toString()], // ✅ Correct targeting
      target_channel: "push",
      headings: { en: title },
      contents: { en: message },
      data: data || {},
    };

      console.log("🚀 Sending OneSignal Notification Payload:");
      console.log(JSON.stringify(payload, null, 2));

      const response = await axios.post(
        `${this.baseURL}/notifications`,
        payload,
        {
          headers: {
            Authorization: `Basic ${this.apiKey}`,
            "Content-Type": "application/json",
          },
        }
      );

      console.log("✅ Notification Sent:", response.data.id);
      return response.data;

    } catch (error) {
      console.error("❌ OneSignal Notification Error:");
      console.error(error.response?.data || error.message);
      throw error;
    }
  }

  // ✅ Tag user using NEW API (if you have OneSignal USER ID, not playerId)
  async setUserTag(onesignalUserId, userId) {
    try {
      const payload = {
        tags: { userId: userId.toString() },
      };

      console.log("🏷️ Setting Tag (New API):", payload);

      const response = await axios.patch(
        `${this.baseURL}/apps/${this.appId}/users/${onesignalUserId}`,
        payload,
        {
          headers: {
            Authorization: `Basic ${this.apiKey}`,
            "Content-Type": "application/json",
          },
        }
      );

      console.log("✅ Tag Updated for User:", onesignalUserId);
      return response.data;

    } catch (error) {
      console.error("❌ Tag Update Error:");
      console.error(error.response?.data || error.message);
      throw error;
    }
  }
}

module.exports = new OneSignalService();

