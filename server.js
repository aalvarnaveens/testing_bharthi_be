
const dotenv = require("dotenv").config();
const express = require("express");
const cors = require("cors");
const authRoutes = require("./router/userRouter");
const departmentRoutes = require("./router/departmentRounter");
const ConnectDb = require("./config/DbConnection");
const ErrorMiddleware = require("./middleware/error");
const cookieParser = require("cookie-parser");
const caseRefer = require('./router/caseReferralRouter');
const pipeline = require('./router/pipelineRouter');
const  referHospital  = require("./router/referHospitalRouter");
const  checkinout  = require("./router/checkIncheckOutRouter");
const  overtime  = require("./router/otRouter");
const  caseClose  = require("./router/closeFormRouter");
const  attendance  = require("./router/attendanceRouter");
const campaignRoutes = require("./router/campaignRouter");
const C2CRouter=require("./router/C2CRouter");
const leaveFormRoutes = require("./router/leaveFormRouter");
const role = require("./router/roleRouter");
const isforum = require("./router/isForumRouter");
const infinityCircle = require("./router/inifinityCircleRouter");
const socialmedia = require("./router/socialMediaRouter");
const whatsapp = require("./router/whatsappRouter");
const masterCheckupRoutes = require("./router/masterCheckupRouter");
const pointsHistory = require("./router/PointsHistoryRouter");
const posterImage = require("./router/posterImageRouter");
const notification = require("./router/notificationRouter");
const session = require("express-session");
// const departmentRoutes = require('./router/departmentRounter');
const app = express();
app.use(cookieParser());
app.use(session({
  secret: process.env.SESSION_SECRET || "secret123",
  resave: false,
  saveUninitialized: true,
  cookie: { maxAge: 5 * 60 * 1000 } // 5 mins
}));
ConnectDb();
app.use(cors({
  origin: ["http://localhost:5173", "https://zippy-bublanina-46abd9.netlify.app"] ,   
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
}));

// Also add this to handle preflight
app.options("*", cors({
  origin: "http://localhost:5173",
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
require("./cron/autoCheckOutCron")
require("./cron/leaveCron")
require("./cron/markAbsent")
// Routes
app.use("/api/auth", authRoutes);
app.get("/",(req,res)=>{
    res.send("server is Running Successfully")
})
app.use("/api/department", departmentRoutes);

// case Referral form
app.use("/api/casereferralform", caseRefer);

// pipeline
app.use("/api/pipeline", pipeline);

// referl hospital
app.use('/api/referhospital',referHospital);

// casecloseform
app.use('/api/caseclose',caseClose);

// checkin checkout
app.use('/api/checkinout',checkinout);

// overtimecheckin overtimecheckout
app.use('/api/overtime',overtime);

// campaigns
app.use("/api/campaigns", campaignRoutes);

// leave form
app.use("/api/leave", leaveFormRoutes);

// attendance router
app.use('/api/attendance',attendance)
// attendance router
app.use('/api/attendance',attendance)
// c2c
app.use('/api/c2c', C2CRouter);
// role
app.use('/api/role', role);

// isForum
app.use('/api/isforum', isforum);

// 2x
//  infinty circle
app.use('/api/infinitycircle', infinityCircle);

// social media
app.use('/api/socialmedia', socialmedia);

// whatsapp
app.use('/api/whatsapp', whatsapp);

// mastercheckup
app.use("/api/mastercheckup", masterCheckupRoutes);

// pointsHistory
app.use("/api/pointshistory", pointsHistory);

// posterImage

app.use("/api/posterImage", posterImage);

// notifications
app.use("/api/notification", notification);


app.use(ErrorMiddleware);
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
