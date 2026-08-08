require("dotenv").config();

const env = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || "development",
  mongoUri: process.env.MONGODB_URI || "",
  mongoDatabase: process.env.MONGODB_DB_NAME || "sister-beauty",
  jwtSecret: process.env.JWT_SECRET || "",
  adminBootstrapKey: process.env.ADMIN_BOOTSTRAP_KEY || "",
  clientOrigins: (process.env.CLIENT_ORIGIN || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  smtp: {
    host: process.env.SMTP_HOST || "",
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
    from: process.env.SMTP_FROM || process.env.SMTP_USER || "",
  },
  emailDevMode: process.env.EMAIL_DEV_MODE === "true",
};

env.validate = () => {
  const missing = [];
  if (!env.mongoUri) missing.push("MONGODB_URI");
  if (!env.jwtSecret || env.jwtSecret.length < 32) missing.push("JWT_SECRET (at least 32 characters)");
  if (env.nodeEnv === "production" && !env.adminBootstrapKey) missing.push("ADMIN_BOOTSTRAP_KEY");
  if (env.nodeEnv === "production" && !env.emailDevMode) {
    if (!env.smtp.host) missing.push("SMTP_HOST");
    if (!env.smtp.user) missing.push("SMTP_USER");
    if (!env.smtp.pass) missing.push("SMTP_PASS");
    if (!env.smtp.from) missing.push("SMTP_FROM");
  }
  if (missing.length) {
    throw new Error(`Missing or insecure environment configuration: ${missing.join(", ")}`);
  }
};

module.exports = env;
