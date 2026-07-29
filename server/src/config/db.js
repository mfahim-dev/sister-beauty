const mongoose = require("mongoose");
const { mongoUri } = require("./env");

async function connectDb() {
  if (!mongoUri) {
    console.warn(
      "MONGODB_URI is not set. Skipping database connection for scaffolding mode.",
    );
    return null;
  }

  await mongoose.connect(mongoUri);
  console.log("Connected to MongoDB");
  return mongoose.connection;
}

module.exports = connectDb;
