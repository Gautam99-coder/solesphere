const { z } = require("zod");

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must contain at least 2 characters").max(50),
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters").max(72, "Password is too long").regex(/[A-Z]/, "Include one uppercase letter").regex(/[a-z]/, "Include one lowercase letter").regex(/[0-9]/, "Include one number"),
});
const emailOtpSchema = z.object({ email: z.string().trim().email("Enter a valid email"), otp: z.string().trim().regex(/^\d{6}$/, "Enter the six-digit code") });
const passwordResetSchema = emailOtpSchema.extend({ password: registerSchema.shape.password });
const emailSchema = z.object({ email: z.string().trim().email("Enter a valid email") });
const loginSchema = z.object({ email: z.string().trim().email("Enter a valid email"), password: z.string().min(1, "Password is required") });
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) return res.status(400).json({ success: false, message: "Validation failed", errors: result.error.issues.map((issue) => ({ field: issue.path.join("."), message: issue.message })) });
  req.body = result.data;
  next();
};
module.exports = { registerSchema, emailOtpSchema, passwordResetSchema, emailSchema, loginSchema, validate };
