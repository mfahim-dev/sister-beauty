const express = require("express");
const cors = require("cors");
const { clientOrigin } = require("./config/env");

const servicesRoutes = require("./routes/services");
const productsRoutes = require("./routes/products");
const slotsRoutes = require("./routes/slots");
const bookingsRoutes = require("./routes/bookings");
const adminRoutes = require("./routes/admin");

const app = express();

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, curl, Postman)
    if (!origin) return callback(null, true);

    const allowed = [
      "http://localhost:5173",
      "http://localhost:3000",
      "http://localhost:5000",
    ];

    if (clientOrigin && clientOrigin !== "*") {
      allowed.push(...clientOrigin.split(",").map((o) => o.trim()));
    }

    if (
      allowed.includes(origin) ||
      origin.endsWith(".vercel.app") ||
      origin.includes("localhost") ||
      clientOrigin === "*"
    ) {
      return callback(null, true);
    }

    // Default fallback to allow public API access anywhere
    return callback(null, true);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Sister Beauty API scaffold is running." });
});

app.use("/api/services", servicesRoutes);
app.use("/api/products", productsRoutes);
app.use("/api/slots", slotsRoutes);
app.use("/api/bookings", bookingsRoutes);
app.use("/api/admin", adminRoutes);

module.exports = app;
