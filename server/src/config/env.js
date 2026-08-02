require("dotenv").config();

const env = {
  port: process.env.PORT || 5000,
  mongoUri:
    process.env.MONGODB_URI ||
    "mongodb+srv://Fahim:cusjih-Defson-sorwo7@sisterbeauty.ljxsmat.mongodb.net/sister-beauty?appName=SisterBeauty",
  jwtSecret: process.env.JWT_SECRET || "HelloFromMilanSisterBeauty",
  clientOrigin: process.env.CLIENT_ORIGIN || "*",
  adminRecoveryKey: process.env.ADMIN_RECOVERY_KEY || "SisterBeauty2026!RecoveryKey",
};

module.exports = env;
