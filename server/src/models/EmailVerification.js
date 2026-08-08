const mongoose = require("mongoose");

const emailVerificationSchema = new mongoose.Schema({
  email: { type: String, required: true, lowercase: true, trim: true, index: true },
  codeHash: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  tokenIdHash: { type: String, unique: true, sparse: true },
  verifiedAt: { type: Date },
  consumedAt: { type: Date },
  expiresAt: { type: Date, required: true, expires: 0 },
}, { timestamps: true });

module.exports = mongoose.model("EmailVerification", emailVerificationSchema);
