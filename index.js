import express from "express";
import nodemailer from "nodemailer";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();

// =====================
// Middleware
// =====================
app.use(cors());
app.use(express.json());

// =====================
// Health Check Route
// =====================
app.get("/", (req, res) => {
  res.send("Vinsight Backend is running");
});

// =====================
// Contact Form Route
// =====================
app.post("/contact", async (req, res) => {
  const { name, email, phone, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ success: false, message: "Missing fields" });
  }

  try {
    // Create transporter
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // =====================
    // 1️⃣ SEND EMAIL TO ADMIN
    // =====================
    await transporter.sendMail({
      from: `"Vinsight Website" <${process.env.EMAIL_USER}>`,
      to: "mian.h@vinsightaccountants.co.uk",
      replyTo: email,
      subject: "New Contact Form Submission",
      text: `
Name: ${name}
Email: ${email}
Phone: ${phone}

Message:
${message}
      `,
    });

    // =====================
    // 2️⃣ AUTO-REPLY TO USER
    // =====================
    await transporter.sendMail({
      from: `"Vinsight Accountants" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "We’ve received your message – Vinsight Accountants",
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6;">
          <p>Dear <strong>${name}</strong>,</p>

          <p>
            Thank you for contacting <strong>Vinsight Accountants</strong>.
            We’ve successfully received your message and our team will get back
            to you shortly.
          </p>

          <hr />

          <p><strong>Your message:</strong></p>
          <p>${message}</p>

          <br />

          <p>
            Kind regards,<br />
            <strong>Vinsight Accountants</strong><br />
            📧 mian.h@vinsightaccountants.co.uk<br />
            📞 +44 7453 420883
          </p>
        </div>
      `,
    });

    // =====================
    // RESPONSE
    // =====================
    res.status(200).json({ success: true });
  } catch (error) {
    console.error("EMAIL ERROR:", error);
    res.status(500).json({ success: false, error: "Email failed" });
  }
});

// =====================
// Start Server
// =====================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
