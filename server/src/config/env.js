require("dotenv").config();

const env = {
  port: process.env.PORT || 5000,
  mongoUri:
    process.env.MONGODB_URI ||
    "mongodb+srv://Fahim:cusjih-Defson-sorwo7@sisterbeauty.ljxsmat.mongodb.net/sister-beauty?appName=SisterBeauty",
  jwtSecret: process.env.JWT_SECRET || "HelloFromMilanSisterBeauty",
  clientOrigin: process.env.CLIENT_ORIGIN || "*",
  adminRecoveryKey: process.env.ADMIN_RECOVERY_KEY || "SisterBeauty2026!RecoveryKey",
  defaultTotpSecret: process.env.DEFAULT_TOTP_SECRET || "JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP", // 20-byte Base32 secret for Studio 2FA
};

module.exports = env;
