const Notification = require('../models/notificationModel');

// Helper functions to check date
const isToday = (date) => {
  const today = new Date();
  return date.getDate() === today.getDate() &&
         date.getMonth() === today.getMonth() &&
         date.getFullYear() === today.getFullYear();
};

const isYesterday = (date) => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return date.getDate() === yesterday.getDate() &&
         date.getMonth() === yesterday.getMonth() &&
         date.getFullYear() === yesterday.getFullYear();
};


const getNotificationsByUserId = async (req, res) => {
  try {
    const userId = req.user._id; // from JWT

    // Make sure user is a doctor
    if (req.user.role !== 'doctor') {
      return res.status(403).json({ success: false, message: 'Access denied. Only doctors allowed.' });
    }

    const notifications = await Notification.find({ userId }).sort({ createdAt: -1 });

    const result = {
      today: [],
      yesterday: [],
      other: [],
      unviewedCount: 0
    };

    notifications.forEach((notif) => {
      const created = new Date(notif.createdAt);

      if (!notif.viewed) result.unviewedCount += 1;

      if (isToday(created)) result.today.push(notif);
      else if (isYesterday(created)) result.yesterday.push(notif);
      else result.other.push(notif);
    });

    res.status(200).json({ success: true, data: result });

  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

module.exports = {
  getNotificationsByUserId
};
