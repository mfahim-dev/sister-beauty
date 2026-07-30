const nodemailer = require("nodemailer");

const createTransporter = () => {
  if (process.env.SMTP_HOST && process.env.SMTP_USER) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT || 587,
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  // Fallback to test ethereal SMTP if no credentials are configured
  return null;
};

exports.sendBookingConfirmationEmail = async ({ booking, service, slot }) => {
  const transporter = createTransporter();
  const dateStr = slot && slot.date ? new Date(slot.date).toLocaleDateString() : "Scheduled Date";
  const timeStr = slot ? `${slot.startTime} - ${slot.endTime}` : "";
  const serviceName = service ? (service.name?.en || service.name?.it || "Beauty Treatment") : "Beauty Treatment";
  const price = service ? `€${service.price}` : "";

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e8d0cb; border-radius: 16px; overflow: hidden; color: #2c2523;">
      <div style="background-color: #632626; padding: 24px; text-align: center; color: #ffffff;">
        <h1 style="margin: 0; font-size: 24px; font-weight: 500;">Sister Beauty — Roma</h1>
        <p style="margin: 6px 0 0; font-size: 14px; opacity: 0.9;">Appointment Confirmation</p>
      </div>

      <div style="padding: 24px; background-color: #faf6f5;">
        <p style="font-size: 16px;">Dear <strong>${booking.customerName}</strong>,</p>
        <p style="font-size: 14px; line-height: 1.6;">Thank you for reserving your treatment with Sister Beauty Studio in Rome. Your appointment has been confirmed!</p>

        <div style="background-color: #ffffff; border: 1px solid #e8d0cb; border-radius: 12px; padding: 20px; margin: 20px 0;">
          <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
            <tr>
              <td style="padding: 8px 0; color: #6b6360;">Reference ID:</td>
              <td style="padding: 8px 0; font-weight: bold; text-align: right; color: #632626;">${booking.bookingReference || booking._id}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #6b6360;">Treatment:</td>
              <td style="padding: 8px 0; font-weight: bold; text-align: right;">${serviceName}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #6b6360;">Date & Time:</td>
              <td style="padding: 8px 0; font-weight: bold; text-align: right;">${dateStr} (${timeStr})</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #6b6360;">Total Due at Studio:</td>
              <td style="padding: 8px 0; font-weight: bold; text-align: right; color: #632626;">${price}</td>
            </tr>
          </table>
        </div>

        <div style="background-color: #f5ebe8; border-radius: 10px; padding: 16px; font-size: 13px; color: #6b6360; line-height: 1.5;">
          <strong>Studio Policy & Free Cancellation:</strong><br/>
          • No prepayment required — pay at your appointment.<br/>
          • Need to reschedule or cancel? Free cancellation up to 24 hours prior.
        </div>

        <div style="text-align: center; margin-top: 24px;">
          <a href="https://wa.me/390612345678" style="display: inline-block; background-color: #632626; color: #ffffff; padding: 12px 24px; border-radius: 24px; text-decoration: none; font-size: 14px; font-weight: bold;">
            Contact Studio on WhatsApp
          </a>
        </div>
      </div>

      <div style="background-color: #f0e2de; padding: 16px; text-align: center; font-size: 12px; color: #6b6360;">
        Sister Beauty — Via del Corso 123, Roma | +39 06 1234 5678
      </div>
    </div>
  `;

  if (transporter) {
    try {
      await transporter.sendMail({
        from: `"Sister Beauty Studio" <${process.env.SMTP_USER}>`,
        to: booking.customerEmail,
        subject: `Appointment Confirmed [${booking.bookingReference || "Sister Beauty"}]`,
        html,
      });
      console.log(`Confirmation email sent to ${booking.customerEmail}`);
    } catch (err) {
      console.error("Error sending confirmation email:", err.message);
    }
  } else {
    console.log(`[SMTP Not Configured] Simulating email send to ${booking.customerEmail} for booking ${booking._id}`);
  }
};
