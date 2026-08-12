const express = require("express");
const cors = require("cors");
const crypto = require("crypto");

const servicesRoutes = require("./routes/services");
const productsRoutes = require("./routes/products");
const slotsRoutes = require("./routes/slots");
const bookingsRoutes = require("./routes/bookings");
const adminRoutes = require("./routes/admin");
const analyticsRoutes = require("./routes/analytics");
const { clientOrigins, nodeEnv, enableProducts } = require("./config/env");
const { getDatabaseHealth } = require("./config/db");

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);

app.use((req, res, next) => {
  const incomingRequestId = String(req.get("x-request-id") || "").trim();
  req.id = incomingRequestId.slice(0, 100) || crypto.randomUUID();
  res.setHeader("x-request-id", req.id);
  res.setHeader("x-content-type-options", "nosniff");
  res.setHeader("x-frame-options", "DENY");
  res.setHeader("referrer-policy", "no-referrer");
  res.setHeader("permissions-policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader("content-security-policy", "default-src 'none'; frame-ancestors 'none'");
  if (nodeEnv === "production") {
    res.setHeader("strict-transport-security", "max-age=31536000; includeSubDomains");
  }
  next();
});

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

app.get(["/api/health/live", "/health/live"], (_req, res) => {
  res.json({ status: "ok", service: "sister-beauty-api", uptimeSeconds: Math.floor(process.uptime()) });
});

app.get(["/api/health", "/health", "/api/health/ready", "/health/ready"], async (_req, res) => {
  const database = await getDatabaseHealth();
  const ready = database.connected;
  res.status(ready ? 200 : 503).json({
    status: ready ? "ok" : "degraded",
    service: "sister-beauty-api",
    checks: { database: ready ? "connected" : "unavailable" },
  });
});

// Route mounts under both /api/... and /... for failsafe compatibility
app.use("/api/services", servicesRoutes);
app.use("/services", servicesRoutes);

if (enableProducts) {
  app.use("/api/products", productsRoutes);
  app.use("/products", productsRoutes);
}

app.use("/api/slots", slotsRoutes);
app.use("/slots", slotsRoutes);

app.use("/api/bookings", bookingsRoutes);
app.use("/bookings", bookingsRoutes);

app.use("/api/admin", adminRoutes);
app.use("/admin", adminRoutes);

app.use("/api/analytics", analyticsRoutes);
app.use("/analytics", analyticsRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "API endpoint not found.", requestId: req.id });
});

app.use((error, req, res, _next) => {
  if (error?.status === 403 && error.message === "Origin is not allowed by CORS.") {
    return res.status(403).json({ message: error.message, requestId: req.id });
  }
  const status = Number.isInteger(error?.status) ? error.status : 500;
  if (status >= 500) {
    console.error(`[${req.id}] Unhandled request error:`, error);
  }
  return res.status(status).json({
    message: status >= 500 ? "An unexpected server error occurred." : error.message,
    requestId: req.id,
  });
});

module.exports = app;
