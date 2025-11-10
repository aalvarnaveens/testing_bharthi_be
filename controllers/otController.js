const Overtime = require("../models/otModel");


exports.otCheckIn = async (req, res) => {
  try {
    const { userId } = req.body;

    const active = await Overtime.findOne({ userId, status: "checked-in" });
    if (active) {
      return res.status(400).json({ success: false, message: "Already checked-in for OT!" });
    }

    const ot = await Overtime.create({
      userId,
      otCheckInTime: new Date(),
      status: "checked-in"
    });

    res.status(201).json({ success: true, message: "OT check-in successful", data: ot });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.otCheckOut = async (req, res) => {
  try {
    const { userId } = req.body;

    const active = await Overtime.findOne({ userId, status: "checked-in" })
                                  .sort({ createdAt: -1 });

    if (!active) {
      return res.status(400).json({ success: false, message: "No active OT session found!" });
    }

    const now = new Date();

    active.otCheckOutTime = now;
    active.status = "checked-out";

    await active.save();

    res.status(200).json({
      success: true,
      message: "OT Checked-out successfully",
      data: active
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
};
