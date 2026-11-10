const mongoose = require("mongoose");

const emailOtpSchema = new mongoose.Schema({
  email: { type: String, required: true, lowercase: true, trim: true, index: true },
  purpose: { type: String, enum: ["REGISTER", "PASSWORD_RESET"], required: true, index: true },
  codeHash: { type: String, required: true },
  pendingName: { type: String, default: "" },
  pendingPasswordHash: { type: String, default: "" },
  attempts: { type: Number, default: 0, min: 0, max: 5 },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
}, { timestamps: true });

emailOtpSchema.index({ email: 1, purpose: 1, createdAt: -1 });
module.exports = mongoose.model("EmailOtp", emailOtpSchema);
