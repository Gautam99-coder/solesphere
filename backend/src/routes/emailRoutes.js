const express = require("express");
const router = express.Router();

const { sendEmail } = require("../services/emailService");

router.post("/test", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    await sendEmail({
      to: email,
      subject: "Welcome to SoleSphere!",
      html: `
        <div style="font-family:Arial;padding:30px;">
          <h1 style="color:#111;">Welcome to SoleSphere!</h1>

          <p>Thank you for joining SoleSphere.</p>

          <p>Your next favourite pair of shoes is waiting for you.</p>

          <h3>Step into something better.</h3>

          <p>Team SoleSphere</p>
        </div>
      `,
    });

    res.status(200).json({
      success: true,
      message: "Test email sent successfully",
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to send email",
    });
  }
});

module.exports = router;