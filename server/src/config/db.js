const mongoose = require("mongoose");
const {
  mongoUri,
  mongoDatabase,
  mongoServerSelectionTimeoutMs,
  mongoConnectMaxAttempts,
  mongoConnectRetryDelayMs,
} = require("./env");

const wait = (milliseconds) => new Promise((resolve) => {
  setTimeout(resolve, milliseconds);
});

async function connectDb() {
  if (!mongoUri) {
    throw new Error("MONGODB_URI is required.");
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  let lastError;
  for (let attempt = 1; attempt <= mongoConnectMaxAttempts; attempt += 1) {
    try {
      await mongoose.connect(mongoUri, {
        dbName: mongoDatabase,
        serverSelectionTimeoutMS: mongoServerSelectionTimeoutMs,
      });
      console.log("Connected to MongoDB successfully");
      return mongoose.connection;
    } catch (error) {
      lastError = error;
      if (attempt === mongoConnectMaxAttempts) break;

      const retryDelay = mongoConnectRetryDelayMs * attempt;
      console.warn(
        `MongoDB connection attempt ${attempt}/${mongoConnectMaxAttempts} failed. Retrying in ${retryDelay}ms.`,
      );
      await wait(retryDelay);
    }
  }

  throw new Error(`MongoDB connection failed: ${lastError?.message || "Unknown connection error"}`);
}

async function getDatabaseHealth() {
  if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
    return { connected: false, state: mongoose.connection.readyState };
  }

  try {
    await mongoose.connection.db.admin().ping();
    return { connected: true, state: mongoose.connection.readyState };
  } catch (_error) {
    return { connected: false, state: mongoose.connection.readyState };
  }
}

async function disconnectDb() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

module.exports = connectDb;
module.exports.getDatabaseHealth = getDatabaseHealth;
module.exports.disconnectDb = disconnectDb;
