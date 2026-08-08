const express = require("express");
const cors = require("cors");

const servicesRoutes = require("./routes/services");
const productsRoutes = require("./routes/products");
const slotsRoutes = require("./routes/slots");
const bookingsRoutes = require("./routes/bookings");
const adminRoutes = require("./routes/admin");
const analyticsRoutes = require("./routes/analytics");
const { clientOrigins, nodeEnv } = require("./config/env");

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);

const originMatches = (origin, configuredOrigin) => {
  if (!configuredOrigin.includes("*")) return origin === configuredOrigin;
  const pattern = configuredOrigin
    .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
    .replaceAll("*", "[^.]+");
  return new RegExp(`^${pattern}$`).test(origin);
};

const isDevelopmentOrigin = (origin) => {
  if (nodeEnv === "production") return false;
  try {
    const { hostname, protocol } = new URL(origin);
    return protocol === "http:" && ["localhost", "127.0.0.1"].includes(hostname);
  } catch (_error) {
    return false;
  }
};

app.use(
  cors({
    origin(origin, callback) {
      if (
        !origin ||
        isDevelopmentOrigin(origin) ||
        clientOrigins.some((configuredOrigin) => originMatches(origin, configuredOrigin))
      ) {
        return callback(null, true);
      }
      const error = new Error("Origin is not allowed by CORS.");
      error.status = 403;
      return callback(error);
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "20kb" }));

app.get(["/api/health", "/health"], (req, res) => {
  res.json({ status: "ok", message: "Sister Beauty API is running." });
});

// Route mounts under both /api/... and /... for failsafe compatibility
app.use("/api/services", servicesRoutes);
app.use("/services", servicesRoutes);

app.use("/api/products", productsRoutes);
app.use("/products", productsRoutes);

app.use("/api/slots", slotsRoutes);
app.use("/slots", slotsRoutes);

app.use("/api/bookings", bookingsRoutes);
app.use("/bookings", bookingsRoutes);

app.use("/api/admin", adminRoutes);
app.use("/admin", adminRoutes);

app.use("/api/analytics", analyticsRoutes);
app.use("/analytics", analyticsRoutes);

app.use((error, _req, res, next) => {
  if (error?.status === 403 && error.message === "Origin is not allowed by CORS.") {
    return res.status(403).json({ message: error.message });
  }
  return next(error);
});

module.exports = app;
