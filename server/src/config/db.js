const mongoose = require("mongoose");
const { mongoUri } = require("./env");

async function connectDb() {
  if (!mongoUri) {
    console.warn(
      "MONGODB_URI is not set. Skipping database connection for scaffolding mode.",
    );
    return null;
  }

  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log("Connected to MongoDB successfully");
    return mongoose.connection;
  } catch (err) {
    console.error("MongoDB connection error:", err.message);
    return null;
  }
}

module.exports = connectDb;
