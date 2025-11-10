// models/Attendance.js
const  mongoose = require('mongoose')

const attendanceSchema = new mongoose.Schema({
  // this currentDoctorId is consider as a employee id 
  currentDoctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  status: { type: String, enum: ['Present', 'Absent', 'Leave'], required: true },
  
},{ timestamps: true });



module.exports = mongoose.model('Attendance', attendanceSchema);
