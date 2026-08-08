const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const EmailVerification = require("../models/EmailVerification");
const { jwtSecret, emailDevMode } = require("../config/env");
const { sendEmailVerificationCode } = require("../utils/mailer");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const normalizeEmail = (email) => String(email || "").trim().toLowerCase();
const hashCode = (code) => crypto.createHmac("sha256", jwtSecret).update(code).digest("hex");
const hashTokenId = (tokenId) => crypto.createHmac("sha256", jwtSecret).update(tokenId).digest("hex");

exports.requestEmailVerification = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    if (!EMAIL_PATTERN.test(email)) {
      return res.status(400).json({ message: "Enter a valid email address." });
    }

    const code = crypto.randomInt(100000, 1000000).toString();
    await EmailVerification.deleteMany({ email });
    await EmailVerification.create({
      email,
      codeHash: hashCode(code),
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    try {
      await sendEmailVerificationCode({ email, code });
    } catch (error) {
      await EmailVerification.deleteMany({ email });
      return res.status(503).json({ message: error.message });
    }

    const response = { message: "A six-digit verification code was sent to your email." };
    if (emailDevMode) response.developmentCode = code;
    return res.json(response);
  } catch (error) {
    return res.status(500).json({ message: "Unable to send verification code.", error: error.message });
  }
};

exports.verifyEmailCode = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const code = String(req.body.code || "").trim();
    if (!EMAIL_PATTERN.test(email) || !/^\d{6}$/.test(code)) {
      return res.status(400).json({ message: "Email and a valid six-digit code are required." });
    }

    const verification = await EmailVerification.findOne({
      email,
      verifiedAt: { $exists: false },
    }).sort({ createdAt: -1 });
    if (!verification || verification.expiresAt <= new Date()) {
      return res.status(400).json({ message: "The verification code has expired. Request a new one." });
    }
    if (verification.attempts >= 5) {
      await verification.deleteOne();
      return res.status(429).json({ message: "Too many incorrect attempts. Request a new code." });
    }

    const suppliedHash = Buffer.from(hashCode(code));
    const expectedHash = Buffer.from(verification.codeHash);
    const valid = suppliedHash.length === expectedHash.length && crypto.timingSafeEqual(suppliedHash, expectedHash);
    if (!valid) {
      verification.attempts += 1;
      await verification.save();
      return res.status(400).json({ message: "The verification code is incorrect." });
    }

    const tokenId = crypto.randomUUID();
    const verifiedAt = new Date();
    const verifiedRecord = await EmailVerification.findOneAndUpdate(
      { _id: verification._id, verifiedAt: { $exists: false } },
      {
        $set: {
          tokenIdHash: hashTokenId(tokenId),
          verifiedAt,
          expiresAt: new Date(verifiedAt.getTime() + 30 * 60 * 1000),
        },
      },
      { new: true },
    );
    if (!verifiedRecord) {
      return res.status(409).json({ message: "This verification code has already been used." });
    }
    const verificationToken = jwt.sign(
      { email, purpose: "booking-email-verification" },
      jwtSecret,
      { expiresIn: "30m", jwtid: tokenId },
    );
    return res.json({ message: "Email verified successfully.", verificationToken });
  } catch (error) {
    return res.status(500).json({ message: "Unable to verify email.", error: error.message });
  }
};
