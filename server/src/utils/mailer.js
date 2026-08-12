const nodemailer = require("nodemailer");
const { smtp, emailDevMode } = require("../config/env");

const hasSmtpConfig = () => Boolean(smtp.host && smtp.user && smtp.pass && smtp.from);

const transporter = hasSmtpConfig()
  ? nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      auth: { user: smtp.user, pass: smtp.pass },
    })
  : null;

const escapeHtml = (value = "") => String(value)
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&#039;");

const serviceName = (service) => service?.name?.en || service?.name?.it || "Beauty Treatment";
const dateText = (slot) => slot?.date
  ? new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "Europe/Rome" }).format(new Date(slot.date))
  : "To be confirmed";

const layout = ({ title, preheader, body }) => `
<!doctype html>
<html><body style="margin:0;background:#faf6f5;color:#2c2523;font-family:Arial,sans-serif">
  <div style="display:none;max-height:0;overflow:hidden">${escapeHtml(preheader)}</div>
  <div style="max-width:600px;margin:24px auto;border:1px solid #e8d0cb;border-radius:16px;overflow:hidden;background:#fff">
    <div style="background:#632626;padding:24px;text-align:center;color:#fff">
      <h1 style="margin:0;font-size:24px">Sister Beauty — Roma</h1>
      <p style="margin:6px 0 0;font-size:14px">${escapeHtml(title)}</p>
    </div>
    <div style="padding:24px;line-height:1.6">${body}</div>
    <div style="background:#f0e2de;padding:16px;text-align:center;font-size:12px;color:#6b6360">
      Sister Beauty Studio · Roma
    </div>
  </div>
</body></html>`;

async function sendMail({ to, subject, html }) {
  if (!transporter) {
    if (emailDevMode) {
      console.info(`[EMAIL_DEV_MODE] ${subject} -> ${to}`);
      return { delivered: false, development: true };
    }
    throw new Error("Email delivery is not configured. Set SMTP_HOST, SMTP_USER, SMTP_PASS and SMTP_FROM.");
  }

  await transporter.sendMail({
    from: `"Sister Beauty Studio" <${smtp.from}>`,
    to,
    subject,
    html,
  });
  return { delivered: true };
}

exports.verifyMailer = async () => {
  if (!transporter) return false;
  await transporter.verify();
  return true;
};

exports.sendEmailVerificationCode = ({ email, code }) => sendMail({
  to: email,
  subject: "Verify your email for Sister Beauty",
  html: layout({
    title: "Email verification",
    preheader: `Your verification code is ${code}`,
    body: `
      <p>Use this one-time code to verify your email address and continue your booking:</p>
      <div style="margin:24px 0;text-align:center;font-size:32px;font-weight:bold;letter-spacing:8px;color:#632626">${escapeHtml(code)}</div>
      <p style="font-size:13px;color:#6b6360">This code expires in 10 minutes. If you did not request it, you can ignore this email.</p>`,
  }),
});

exports.sendBookingConfirmationEmail = ({ booking, service, slot }) => sendMail({
  to: booking.customerEmail,
  subject: `Booking confirmed — ${booking.bookingReference}`,
  html: layout({
    title: "Appointment confirmation",
    preheader: `Your appointment ${booking.bookingReference} is confirmed`,
    body: `
      <p>Dear <strong>${escapeHtml(booking.customerName)}</strong>, your appointment has been reserved.</p>
      <div style="background:#faf6f5;border:1px solid #e8d0cb;border-radius:12px;padding:20px">
        <p><strong>Reference:</strong> ${escapeHtml(booking.bookingReference)}</p>
        <p><strong>Treatment:</strong> ${escapeHtml(serviceName(service))}</p>
        <p><strong>Date:</strong> ${escapeHtml(dateText(slot))}</p>
        <p><strong>Time:</strong> ${escapeHtml(slot ? `${slot.startTime}–${slot.endTime}` : "To be confirmed")}</p>
        <p><strong>Amount due at studio:</strong> €${escapeHtml(service?.price ?? "—")}</p>
      </div>
      <p style="font-size:13px;color:#6b6360">Keep this reference private. You will need it to view or cancel your appointment.</p>`,
  }),
});

exports.sendBookingCancellationEmail = ({ booking, service, slot }) => sendMail({
  to: booking.customerEmail,
  subject: `Booking cancelled — ${booking.bookingReference}`,
  html: layout({
    title: "Appointment cancellation",
    preheader: `Appointment ${booking.bookingReference} was cancelled`,
    body: `
      <p>Dear <strong>${escapeHtml(booking.customerName)}</strong>, your appointment has been cancelled and the time has been released.</p>
      <p><strong>${escapeHtml(serviceName(service))}</strong><br>${escapeHtml(dateText(slot))}${slot ? ` at ${escapeHtml(slot.startTime)}` : ""}</p>
      <p>No cancellation charge has been applied.</p>`,
  }),
});

exports.sendBookingRescheduledEmail = ({ booking, service, slot, previousSlot }) => sendMail({
  to: booking.customerEmail,
  subject: `Appointment rescheduled — ${booking.bookingReference}`,
  html: layout({
    title: "Appointment rescheduled",
    preheader: `Your appointment ${booking.bookingReference} has a new date and time`,
    body: `
      <p>Dear <strong>${escapeHtml(booking.customerName)}</strong>, your appointment has been moved successfully.</p>
      <div style="background:#faf6f5;border:1px solid #e8d0cb;border-radius:12px;padding:20px">
        <p><strong>Treatment:</strong> ${escapeHtml(serviceName(service))}</p>
        <p><strong>Previous appointment:</strong> ${escapeHtml(dateText(previousSlot))}${previousSlot ? ` at ${escapeHtml(previousSlot.startTime)}` : ""}</p>
        <p><strong>New appointment:</strong> ${escapeHtml(dateText(slot))}${slot ? ` at ${escapeHtml(slot.startTime)}` : ""}</p>
        <p><strong>Reference:</strong> ${escapeHtml(booking.bookingReference)}</p>
      </div>
      <p style="font-size:13px;color:#6b6360">Keep your reference private. You can use it to manage this appointment online.</p>`,
  }),
});

exports.sendBookingReminderEmail = ({ booking, service, slot }) => sendMail({
  to: booking.customerEmail,
  subject: `Appointment reminder — ${booking.bookingReference}`,
  html: layout({
    title: "Your appointment is tomorrow",
    preheader: `Reminder for appointment ${booking.bookingReference}`,
    body: `
      <p>Dear <strong>${escapeHtml(booking.customerName)}</strong>, this is a friendly reminder that your Sister Beauty appointment is tomorrow.</p>
      <div style="background:#faf6f5;border:1px solid #e8d0cb;border-radius:12px;padding:20px">
        <p><strong>Treatment:</strong> ${escapeHtml(serviceName(service))}</p>
        <p><strong>Date:</strong> ${escapeHtml(dateText(slot))}</p>
        <p><strong>Time:</strong> ${escapeHtml(slot ? `${slot.startTime}–${slot.endTime}` : "To be confirmed")}</p>
        <p><strong>Reference:</strong> ${escapeHtml(booking.bookingReference)}</p>
      </div>
      <p style="font-size:13px;color:#6b6360">If you need to change your appointment, use the private reference on the Sister Beauty booking page.</p>`,
  }),
});

exports.sendBookingStatusEmail = ({ booking, service, slot }) => sendMail({
  to: booking.customerEmail,
  subject: `Booking update — ${booking.bookingReference}`,
  html: layout({
    title: "Appointment update",
    preheader: `Your booking status is now ${booking.status}`,
    body: `
      <p>Dear <strong>${escapeHtml(booking.customerName)}</strong>, your appointment status is now <strong>${escapeHtml(booking.status)}</strong>.</p>
      <p><strong>${escapeHtml(serviceName(service))}</strong><br>${escapeHtml(dateText(slot))}${slot ? ` at ${escapeHtml(slot.startTime)}` : ""}</p>
      <p>Reference: <strong>${escapeHtml(booking.bookingReference)}</strong></p>`,
  }),
});

exports.isEmailConfigured = hasSmtpConfig;
