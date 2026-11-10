const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Verify SMTP connection
const verifyEmailConnection = async () => {
  try {
    await transporter.verify();
    console.log("Email server connected successfully");
  } catch (error) {
    console.error("Email connection failed:", error.message);
  }
};

// Send email
const sendEmail = async ({ to, subject, html }) => {
  try {
    const info = await transporter.sendMail({
      from: `"SoleSphere" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });

    console.log("Email sent:", info.messageId);

    return info;
  } catch (error) {
    console.error("Email sending failed:", error.message);
    throw error;
  }
};

module.exports = {
  sendEmail,
  verifyEmailConnection,
};