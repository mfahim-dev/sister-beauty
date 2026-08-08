const express = require("express");
const cors = require("cors");

const servicesRoutes = require("./routes/services");
const productsRoutes = require("./routes/products");
const slotsRoutes = require("./routes/slots");
const bookingsRoutes = require("./routes/bookings");
const adminRoutes = require("./routes/admin");
const analyticsRoutes = require("./routes/analytics");
const { clientOrigins } = require("./config/env");

const app = express();
app.disable("x-powered-by");

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || clientOrigins.includes(origin)) return callback(null, true);
      return callback(new Error("Origin is not allowed by CORS."));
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

module.exports = app;
