const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
});

async function handleBooking(req, res) {
  const { name, email, phone, appliance, issue } = req.body;

  if (!name || !email || !phone || !appliance || !issue) {
    return res.status(400).json({ success: false, message: "All fields are required." });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ success: false, message: "Invalid email address." });
  }

  try {
    // Auto-reply to the customer
    await transporter.sendMail({
      from: `"${process.env.MAIL_FROM_NAME || "Fixora Support"}" <${process.env.MAIL_USER}>`,
      to: email,
      subject: "Thank you for contacting Fixora!",
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#1a1a1a">
          <div style="background:#1E3A8A;padding:32px 24px;border-radius:12px 12px 0 0">
            <h1 style="margin:0;color:#fff;font-size:24px">Fixora Appliance Repair</h1>
          </div>
          <div style="background:#f9fafb;padding:32px 24px;border-radius:0 0 12px 12px;border:1px solid #e5e7eb">
            <p style="font-size:16px;margin-top:0">Hi <strong>${name}</strong>,</p>
            <p style="font-size:16px">
              Thank you for contacting us! We have received your service request and our
              team will get back to you shortly to confirm your appointment.
            </p>
            <div style="background:#fff;border:1px solid #e5e7eb;border-radius:8px;padding:20px;margin:24px 0">
              <h3 style="margin-top:0;color:#1E3A8A;font-size:14px;text-transform:uppercase;letter-spacing:.05em">
                Your Request Summary
              </h3>
              <table style="width:100%;border-collapse:collapse;font-size:14px">
                <tr><td style="padding:6px 0;color:#6b7280;width:40%">Name</td><td style="padding:6px 0"><strong>${name}</strong></td></tr>
                <tr><td style="padding:6px 0;color:#6b7280">Phone</td><td style="padding:6px 0"><strong>${phone}</strong></td></tr>
                <tr><td style="padding:6px 0;color:#6b7280">Appliance</td><td style="padding:6px 0"><strong>${appliance}</strong></td></tr>
                <tr><td style="padding:6px 0;color:#6b7280;vertical-align:top">Issue</td><td style="padding:6px 0"><strong>${issue}</strong></td></tr>
              </table>
            </div>
            <p style="font-size:14px;color:#6b7280;margin-bottom:0">
              If you have any questions, reply to this email or call us directly.<br/>
              We typically respond within 30 minutes during business hours.
            </p>
          </div>
          <p style="text-align:center;font-size:12px;color:#9ca3af;margin-top:16px">
            © ${new Date().getFullYear()} Fixora. All rights reserved.
          </p>
        </div>
      `,
    });

    // Internal notification to the business
    await transporter.sendMail({
      from: `"Fixora Bookings" <${process.env.MAIL_USER}>`,
      to: process.env.MAIL_USER,
      subject: `New Service Request — ${appliance} (${name})`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;color:#1a1a1a">
          <h2 style="color:#1E3A8A">New Booking Received</h2>
          <table style="width:100%;border-collapse:collapse;font-size:14px">
            <tr><td style="padding:8px 0;color:#6b7280;width:35%">Name</td><td>${name}</td></tr>
            <tr><td style="padding:8px 0;color:#6b7280">Email</td><td>${email}</td></tr>
            <tr><td style="padding:8px 0;color:#6b7280">Phone</td><td>${phone}</td></tr>
            <tr><td style="padding:8px 0;color:#6b7280">Appliance</td><td>${appliance}</td></tr>
            <tr><td style="padding:8px 0;color:#6b7280;vertical-align:top">Issue</td><td>${issue}</td></tr>
          </table>
        </div>
      `,
    });

    return res.status(200).json({ success: true, message: "Request received! Check your email for confirmation." });
  } catch (err) {
    console.error("Email error:", err.message);
    return res.status(500).json({ success: false, message: "Failed to send email. Please try again." });
  }
}

module.exports = { handleBooking };
