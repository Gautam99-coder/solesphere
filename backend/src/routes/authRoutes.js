const express = require("express");
const rateLimit = require("express-rate-limit");
const { requestRegistrationOtp, verifyRegistrationOtp, requestPasswordResetOtp, verifyPasswordResetOtp, login, logout, getMe, updateProfile } = require("../controllers/authController");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const { registerSchema, emailOtpSchema, passwordResetSchema, emailSchema, loginSchema, validate } = require("../validators/authValidator");

const router = express.Router();
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: "draft-8", legacyHeaders: false, message: { success: false, message: "Too many attempts. Please try again later." } });
const otpLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 8, standardHeaders: "draft-8", legacyHeaders: false, message: { success: false, message: "Too many verification attempts. Please try again later." } });

router.post("/register/request-otp", otpLimiter, validate(registerSchema), requestRegistrationOtp);
router.post("/register/verify-otp", otpLimiter, validate(emailOtpSchema), verifyRegistrationOtp);
router.post("/forgot-password/request-otp", otpLimiter, validate(emailSchema), requestPasswordResetOtp);
router.post("/forgot-password/verify-otp", otpLimiter, validate(passwordResetSchema), verifyPasswordResetOtp);
router.post("/login", authLimiter, validate(loginSchema), login);
router.post("/logout", protect, logout);
router.get("/me", protect, getMe);
router.patch("/profile", protect, updateProfile);
router.get("/admin-test", protect, adminOnly, (req, res) => res.json({ success: true, message: "Welcome to SoleSphere Admin Panel" }));
module.exports = router;
