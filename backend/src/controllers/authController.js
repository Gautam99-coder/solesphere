const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const EmailOtp = require("../models/EmailOtp");
const { sendEmail } = require("../services/emailService");
const { welcomeTemplate, otpTemplate } = require("../utils/emailTemplates");

const generateToken = (userId) => jwt.sign(
  { userId },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
);

const cookieOptions = () => {
  const isProduction = process.env.NODE_ENV === "production" || process.env.RENDER === "true";
  const sameSite = process.env.COOKIE_SAME_SITE || (isProduction ? "none" : "lax");
  return {
    httpOnly: true,
    secure: isProduction || sameSite === "none",
    sameSite,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  };
};

const sendAuthResponse = (res, user, statusCode) => {
  res.cookie("token", generateToken(user._id), cookieOptions());
  return res.status(statusCode).json({
    success: true,
    message: "Authentication successful",
    user: { id: user._id, name: user.name, email: user.email, phone: user.phone || "", role: user.role, isEmailVerified: user.isEmailVerified !== false },
  });
};

const normalizeEmail = (value) => String(value || "").trim().toLowerCase();
const isGmailAddress = (email) => /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@gmail\.com$/.test(email);
const hashOtp = (code) => crypto.createHash("sha256").update(`${process.env.OTP_HASH_SECRET || process.env.JWT_SECRET}:${code}`).digest("hex");
const issueOtp = () => crypto.randomInt(0, 1_000_000).toString().padStart(6, "0");
const otpExpiry = () => new Date(Date.now() + 10 * 60 * 1000);

const deliverOtp = async ({ email, purpose, code, pendingName = "", pendingPasswordHash = "" }) => {
  await EmailOtp.deleteMany({ email, purpose });
  await EmailOtp.create({ email, purpose, codeHash: hashOtp(code), pendingName, pendingPasswordHash, expiresAt: otpExpiry() });
  const mail = otpTemplate({ code, purpose });
  try {
    await sendEmail({ to: email, subject: mail.subject, html: mail.html });
  } catch (error) {
    await EmailOtp.deleteMany({ email, purpose });
    throw error;
  }
};

const consumeOtp = async (email, purpose, code) => {
  const record = await EmailOtp.findOne({ email, purpose }).sort({ createdAt: -1 });
  if (!record || record.expiresAt <= new Date() || record.attempts >= 5) return null;
  const submittedHash = Buffer.from(hashOtp(String(code || "")));
  const storedHash = Buffer.from(record.codeHash);
  const valid = submittedHash.length === storedHash.length && crypto.timingSafeEqual(submittedHash, storedHash);
  if (!valid) {
    await EmailOtp.updateOne({ _id: record._id, attempts: { $lt: 5 } }, { $inc: { attempts: 1 } });
    return null;
  }
  return EmailOtp.findOneAndDelete({ _id: record._id, codeHash: record.codeHash, expiresAt: { $gt: new Date() }, attempts: { $lt: 5 } });
};

const requestRegistrationOtp = async (req, res) => {
  const email = normalizeEmail(req.body.email);
  if (!isGmailAddress(email)) return res.status(400).json({ success: false, message: "Use a valid Gmail address to create your account." });
  if (await User.exists({ email })) return res.status(409).json({ success: false, message: "Email already registered. Sign in instead." });
  const passwordHash = await bcrypt.hash(req.body.password, 12);
  try {
    await deliverOtp({ email, purpose: "REGISTER", code: issueOtp(), pendingName: req.body.name.trim(), pendingPasswordHash: passwordHash });
    return res.status(200).json({ success: true, message: "Verification code sent. Check your Gmail inbox and spam folder." });
  } catch (error) {
    console.error("Registration OTP delivery failed:", error.message);
    return res.status(503).json({ success: false, message: "We could not send a verification code. Check email setup and try again." });
  }
};

const verifyRegistrationOtp = async (req, res) => {
  const email = normalizeEmail(req.body.email);
  const record = await consumeOtp(email, "REGISTER", req.body.otp);
  if (!record || !record.pendingPasswordHash || !record.pendingName) {
    return res.status(400).json({ success: false, message: "That code is invalid or expired. Request a new one and try again." });
  }
  if (await User.exists({ email })) return res.status(409).json({ success: false, message: "Email already registered. Sign in instead." });
  try {
    const user = await User.createWithPasswordHash({ name: record.pendingName, email, passwordHash: record.pendingPasswordHash });
    const welcome = welcomeTemplate(user);
    sendEmail({ to: email, subject: welcome.subject, html: welcome.html }).catch((error) => console.error("Welcome email failed:", error.message));
    return sendAuthResponse(res, user, 201);
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ success: false, message: "Email already registered. Sign in instead." });
    throw error;
  }
};

const requestPasswordResetOtp = async (req, res) => {
  const email = normalizeEmail(req.body.email);
  const generic = { success: true, message: "If a verified Gmail account exists, a reset code has been sent." };
  if (!isGmailAddress(email)) return res.status(200).json(generic);
  const user = await User.findOne({ email, isActive: true, isEmailVerified: true });
  if (!user) return res.status(200).json(generic);
  try {
    await deliverOtp({ email, purpose: "PASSWORD_RESET", code: issueOtp() });
  } catch (error) {
    console.error("Password reset OTP delivery failed:", error.message);
    return res.status(503).json({ success: false, message: "We could not send a reset code. Check email setup and try again." });
  }
  return res.status(200).json(generic);
};

const verifyPasswordResetOtp = async (req, res) => {
  const email = normalizeEmail(req.body.email);
  const record = await consumeOtp(email, "PASSWORD_RESET", req.body.otp);
  if (!record) return res.status(400).json({ success: false, message: "That code is invalid or expired. Request a new one and try again." });
  const user = await User.findOne({ email, isActive: true, isEmailVerified: true }).select("+password");
  if (!user) return res.status(400).json({ success: false, message: "That code is invalid or expired. Request a new one and try again." });
  user.password = req.body.password;
  await user.save();
  return res.status(200).json({ success: true, message: "Password updated. You can sign in now." });
};

const login = async (req, res) => {
  const email = normalizeEmail(req.body.email);
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(req.body.password))) return res.status(401).json({ success: false, message: "Invalid email or password" });
  if (!user.isActive) return res.status(403).json({ success: false, message: "Your account is inactive" });
  if (user.isEmailVerified === false) return res.status(403).json({ success: false, message: "Verify your email before signing in." });
  return sendAuthResponse(res, user, 200);
};

const updateProfile = async (req, res) => {
  const name = String(req.body.name || "").trim();
  const phone = String(req.body.phone || "").trim();
  if (name.length < 2 || name.length > 50) return res.status(400).json({ success: false, message: "Name must be 2 to 50 characters." });
  if (phone && !/^\+?[0-9\s()-]{7,20}$/.test(phone)) return res.status(400).json({ success: false, message: "Enter a valid contact number." });
  req.user.name = name;
  req.user.phone = phone;
  await req.user.save();
  return res.status(200).json({ success: true, message: "Profile updated.", user: { id: req.user._id, name: req.user.name, email: req.user.email, phone: req.user.phone, role: req.user.role, isEmailVerified: req.user.isEmailVerified !== false } });
};

const logout = (req, res) => {
  res.clearCookie("token", cookieOptions());
  return res.status(200).json({ success: true, message: "Logged out successfully" });
};

const getMe = (req, res) => res.status(200).json({ success: true, user: { id: req.user._id, name: req.user.name, email: req.user.email, phone: req.user.phone || "", role: req.user.role, isEmailVerified: req.user.isEmailVerified !== false } });

module.exports = { requestRegistrationOtp, verifyRegistrationOtp, requestPasswordResetOtp, verifyPasswordResetOtp, login, updateProfile, logout, getMe };
