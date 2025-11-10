

// const jwt = require("jsonwebtoken");

// const createJwt = (res, user) => {
//   if (!user) {
//     return res.status(404).json({
//       success: false,
//       code: 0,
//       message: "User not found"
//     });
//   }

//   const token = jwt.sign(
//     { userId: user._id,role: user.role },
//     process.env.SECRET_key,
//     { expiresIn: "2d" }
//   );

//   return res.cookie("token", token, {
//     path: "/",
//     httpOnly: true,
//     expires: new Date(Date.now() + 1000 * 86400),
//     sameSite: "none",
//     secure: true,
//   }).status(200).json({
//     success: true,
//     code: 1,   // ✅ User found
//     user,
//     token,
//     newUser: user.newUser, 
//   });
// };

// module.exports = createJwt;






const jwt = require("jsonwebtoken");

const createJwt = (res, user) => {
  if (!user) {
    return res.status(404).json({
      success: false,
      code: 0,
      message: "User not found"
    });
  }

  // ✅ Access Token (2 days)
  const accessToken = jwt.sign(
    { userId: user._id, role: user.role },
    process.env.SECRET_key,
    { expiresIn: "2d" }
    // { expiresIn: "5m" }
  );

  // ✅ Refresh Token (7 days)
  const refreshToken = jwt.sign(
    { userId: user._id },
    process.env.REFRESH_SECRET_KEY,
    { expiresIn: "7d" }
  );

  // Save refreshToken in httpOnly cookie
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    path: "/",
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  return res.cookie("token", accessToken, {
    path: "/",
    httpOnly: true,
    expires: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    sameSite: "none",
    secure: true,
  }).status(200).json({
    success: true,
    code: 1,
    user,
    accessToken,
    refreshToken, // 👈 only for Postman testing, frontend la cookie use pannunga
    newUser: user.newUser,
  });
};

module.exports = createJwt;
