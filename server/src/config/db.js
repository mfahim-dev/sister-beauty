const mongoose = require("mongoose");
const { mongoUri, mongoDatabase } = require("./env");

async function connectDb() {
  if (!mongoUri) {
    throw new Error("MONGODB_URI is required.");
  }

  try {
    await mongoose.connect(mongoUri, {
      dbName: mongoDatabase,
      serverSelectionTimeoutMS: 5000,
    });
    console.log("Connected to MongoDB successfully");
    return mongoose.connection;
  } catch (err) {
    throw new Error(`MongoDB connection failed: ${err.message}`);
  }
}

module.exports = connectDb;
