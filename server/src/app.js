const express = require("express");
const cors = require("cors");
const { clientOrigin } = require("./config/env");

const servicesRoutes = require("./routes/services");
const productsRoutes = require("./routes/products");
const slotsRoutes = require("./routes/slots");
const bookingsRoutes = require("./routes/bookings");
const adminRoutes = require("./routes/admin");

const app = express();

app.use(
  cors({
    origin: clientOrigin || true,
  }),
);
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
