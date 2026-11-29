const nodemailer = require("nodemailer");

/**
 * Sends a real-time email alert when a new lead/inquiry is submitted
 */
const sendLeadNotification = async (leadData) => {
  const emailUser = process.env.EMAIL_USER;
  const emailPass = process.env.EMAIL_PASS;
  const recipient =
    process.env.ADMIN_NOTIFICATION_EMAIL ||
    process.env.ADMIN_EMAIL ||
    "srikant.blrrealtor@gmail.com";

  if (!emailUser || !emailPass) {
    console.log(
      "⚠️ EMAIL_USER or EMAIL_PASS not configured in .env. Skipping email delivery."
    );
    return {
      sent: false,
      reason: "Email credentials not configured in environment",
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || "gmail",
      host: process.env.EMAIL_HOST || "smtp.gmail.com",
      port: process.env.EMAIL_PORT ? parseInt(process.env.EMAIL_PORT) : 465,
      secure: process.env.EMAIL_SECURE === "true" || true,
      auth: {
        user: emailUser,
        pass: emailPass,
      },
    });

    const cleanPhone = (leadData.phone || "").replace(/[^0-9]/g, "");
    const waLink = `https://wa.me/${cleanPhone.startsWith("91") ? cleanPhone : "91" + cleanPhone}`;
    const dateFormatted = new Date().toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
    });

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #0f172a; color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #1e293b;">
        <div style="background: linear-gradient(135deg, #eab308, #ca8a04); padding: 24px; text-align: center;">
          <h1 style="margin: 0; color: #000000; font-size: 22px; font-weight: 900;">🏠 OSHN BLR REALTOR</h1>
          <p style="margin: 6px 0 0 0; color: #1e293b; font-size: 13px; font-weight: bold;">NEW CLIENT INQUIRY RECEIVED</p>
        </div>
        
        <div style="padding: 24px;">
          <p style="font-size: 14px; color: #94a3b8; margin-top: 0;">A new property lead was just submitted on the website:</p>
          
          <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px;">
            <tr style="border-bottom: 1px solid #1e293b;">
              <td style="padding: 10px 0; color: #94a3b8; width: 35%;">👤 Client Name:</td>
              <td style="padding: 10px 0; color: #facc15; font-weight: bold;">${leadData.name}</td>
            </tr>
            <tr style="border-bottom: 1px solid #1e293b;">
              <td style="padding: 10px 0; color: #94a3b8;">📞 Phone Number:</td>
              <td style="padding: 10px 0;">
                <a href="tel:${leadData.phone}" style="color: #38bdf8; text-decoration: none; font-weight: bold;">${leadData.phone}</a>
              </td>
            </tr>
            <tr style="border-bottom: 1px solid #1e293b;">
              <td style="padding: 10px 0; color: #94a3b8;">✉️ Email Address:</td>
              <td style="padding: 10px 0;">
                <a href="mailto:${leadData.email}" style="color: #38bdf8; text-decoration: none;">${leadData.email}</a>
              </td>
            </tr>
            ${
              leadData.property
                ? `
            <tr style="border-bottom: 1px solid #1e293b;">
              <td style="padding: 10px 0; color: #94a3b8;">🏢 Project of Interest:</td>
              <td style="padding: 10px 0; color: #ffffff; font-weight: bold;">${leadData.property}</td>
            </tr>
            `
                : ""
            }
            <tr style="border-bottom: 1px solid #1e293b;">
              <td style="padding: 10px 0; color: #94a3b8;">🕒 Received At:</td>
              <td style="padding: 10px 0; color: #e2e8f0;">${dateFormatted} (IST)</td>
            </tr>
          </table>

          <div style="background-color: #1e293b; padding: 14px; border-radius: 10px; margin: 20px 0; font-style: italic; color: #cbd5e1; font-size: 13px; line-height: 1.5;">
            "${leadData.message}"
          </div>

          <div style="margin-top: 24px; text-align: center;">
            <a href="${waLink}" style="background-color: #25D366; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 14px; display: inline-block; margin-right: 10px; margin-bottom: 8px;">
              💬 Chat on WhatsApp
            </a>
            <a href="tel:${leadData.phone}" style="background-color: #eab308; color: #000000; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 14px; display: inline-block; margin-bottom: 8px;">
              📞 Call Now
            </a>
          </div>
        </div>

        <div style="background-color: #020617; padding: 14px; text-align: center; font-size: 11px; color: #64748b; border-top: 1px solid #1e293b;">
          OSHN BLR REALTOR • Powered by Syntrixad Lead Engine
        </div>
      </div>
    `;

    const info = await transporter.sendMail({
      from: `"OSHN BLR Leads" <${emailUser}>`,
      to: recipient,
      subject: `🔔 New Lead: ${leadData.name} - ${leadData.property || "Property Inquiry"}`,
      html: htmlContent,
    });

    console.log("✅ Lead notification email sent successfully:", info.messageId);
    return { sent: true, messageId: info.messageId };
  } catch (error) {
    console.error("❌ Failed to send lead notification email:", error.message);
    return { sent: false, error: error.message };
  }
};

module.exports = { sendLeadNotification };
