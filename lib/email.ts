import { Resend } from "resend";

const FROM_EMAIL =
  process.env.EMAIL_FROM || "EventFlow Weddings <onboarding@resend.dev>";

function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || apiKey === "your_resend_api_key_here") {
    return null;
  }
  return new Resend(apiKey);
}

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
}

async function sendEmailWithFallback({ to, subject, html }: SendEmailParams) {
  const resend = getResendClient();
  if (!resend) {
    console.info("[Email Fallback - No RESEND_API_KEY]", { to, subject });
    return { success: true, fallback: true };
  }

  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject,
      html,
    });

    if (error) {
      console.warn("[Email Fallback - Resend API error]", error, {
        to,
        subject,
      });
      return { success: true, fallback: true, error };
    }

    return { success: true, fallback: false, id: data?.id };
  } catch (err) {
    console.warn("[Email Fallback - Exception]", err, { to, subject });
    return { success: true, fallback: true };
  }
}

export async function sendWelcomeEmail(user: { name: string; email: string }) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  return sendEmailWithFallback({
    to: user.email,
    subject: "Welcome to EventFlow — Start Designing Your Wedding Invitation",
    html: `
      <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#0f172a;color:#f8fafc;border-radius:16px;">
        <h1 style="color:#a78bfa;margin-bottom:8px;">Welcome to EventFlow, ${user.name}!</h1>
        <p style="color:#cbd5e1;line-height:1.6;">
          Your account is ready. Create trilingual (English, Sinhala &amp; Tamil) digital wedding invitations, track Kids plate discounts, plan your bar stock, and check guests in with QR codes.
        </p>
        <div style="margin:24px 0;">
          <a href="${appUrl}/dashboard" style="display:inline-block;padding:12px 24px;background:#7c3aed;color:#ffffff;text-decoration:none;border-radius:10px;font-weight:600;">
            Open Your Dashboard
          </a>
        </div>
        <p style="color:#64748b;font-size:12px;">EventFlow SaaS</p>
      </div>
    `,
  });
}

export async function sendGuestInviteEmail(params: {
  guestName: string;
  guestEmail: string;
  eventTitle: string;
  brideName: string;
  groomName: string;
  eventDate: string;
  venueName: string;
  inviteUrl: string;
}) {
  return sendEmailWithFallback({
    to: params.guestEmail,
    subject: `You're Invited: ${params.brideName} & ${params.groomName}'s Wedding`,
    html: `
      <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;padding:28px;background:#0f172a;color:#f8fafc;border-radius:16px;">
        <p style="text-transform:uppercase;letter-spacing:2px;font-size:12px;color:#c084fc;margin:0 0 8px;">Wedding Invitation</p>
        <h1 style="margin:0 0 12px;font-size:26px;">${params.brideName} &amp; ${params.groomName}</h1>
        <p style="color:#cbd5e1;line-height:1.6;">Dear ${params.guestName},</p>
        <p style="color:#cbd5e1;line-height:1.6;">
          You are warmly invited to <strong>${params.eventTitle}</strong> on <strong>${params.eventDate}</strong> at <strong>${params.venueName}</strong>.
        </p>
        <div style="margin:24px 0;">
          <a href="${params.inviteUrl}" style="display:inline-block;padding:14px 28px;background:linear-gradient(135deg,#7c3aed,#ec4899);color:#ffffff;text-decoration:none;border-radius:10px;font-weight:600;">
            View Invitation &amp; RSVP
          </a>
        </div>
        <p style="color:#94a3b8;font-size:13px;">Available in English, සිංහල, and தமிழ்.</p>
      </div>
    `,
  });
}

export async function sendRsvpConfirmationEmail(params: {
  guestName: string;
  guestEmail: string;
  eventTitle: string;
  eventDate: string;
  venueName: string;
  adultsCount: number;
  kidsCount: number;
  inviteUrl: string;
  qrDataUrl?: string;
}) {
  return sendEmailWithFallback({
    to: params.guestEmail,
    subject: `RSVP Confirmed & QR Pass — ${params.eventTitle}`,
    html: `
      <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;padding:28px;background:#0f172a;color:#f8fafc;border-radius:16px;">
        <h1 style="color:#34d399;margin:0 0 12px;">RSVP Confirmed!</h1>
        <p style="color:#cbd5e1;line-height:1.6;">
          Thank you, <strong>${params.guestName}</strong>. We have reserved <strong>${params.adultsCount} adult(s)</strong> and <strong>${params.kidsCount} kid(s)</strong> for <strong>${params.eventTitle}</strong>.
        </p>
        <p style="color:#cbd5e1;"><strong>Date:</strong> ${params.eventDate}<br/><strong>Venue:</strong> ${params.venueName}</p>
        ${
          params.qrDataUrl
            ? `<div style="margin:24px 0;text-align:center;background:#ffffff;padding:16px;border-radius:12px;">
                <img src="${params.qrDataUrl}" alt="Entry QR Code" width="200" height="200" />
                <p style="color:#0f172a;font-size:12px;margin:8px 0 0;">Show this QR pass at the venue entrance</p>
              </div>`
            : ""
        }
        <a href="${params.inviteUrl}" style="display:inline-block;padding:12px 24px;background:#7c3aed;color:#ffffff;text-decoration:none;border-radius:10px;font-weight:600;">
          Open Digital Pass
        </a>
      </div>
    `,
  });
}

export async function sendEventReminderEmail(params: {
  guestName: string;
  guestEmail: string;
  eventTitle: string;
  eventDate: string;
  venueName: string;
  inviteUrl: string;
}) {
  return sendEmailWithFallback({
    to: params.guestEmail,
    subject: `Reminder: ${params.eventTitle} is coming up!`,
    html: `
      <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;padding:28px;background:#0f172a;color:#f8fafc;border-radius:16px;">
        <h1 style="color:#a78bfa;margin:0 0 12px;">See You Soon, ${params.guestName}!</h1>
        <p style="color:#cbd5e1;line-height:1.6;">
          This is a friendly reminder for <strong>${params.eventTitle}</strong> on <strong>${params.eventDate}</strong> at <strong>${params.venueName}</strong>.
        </p>
        <p style="color:#cbd5e1;">Don't forget to have your personal QR pass ready at check-in:</p>
        <div style="margin:24px 0;">
          <a href="${params.inviteUrl}" style="display:inline-block;padding:12px 24px;background:#7c3aed;color:#ffffff;text-decoration:none;border-radius:10px;font-weight:600;">
            View Your QR Pass
          </a>
        </div>
      </div>
    `,
  });
}
