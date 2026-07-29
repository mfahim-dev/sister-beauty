require("dotenv").config();

const env = {
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGODB_URI || "",
  jwtSecret: process.env.JWT_SECRET || "development-secret",
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
};

module.exports = env;
