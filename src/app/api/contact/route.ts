import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

function validate(body: unknown): body is ContactPayload {
  if (!body || typeof body !== "object") return false;
  const b = body as Record<string, unknown>;
  return (
    typeof b.name === "string" && b.name.trim().length > 0 &&
    typeof b.email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email) &&
    typeof b.message === "string" && b.message.trim().length > 0
  );
}

function buildHtml(data: ContactPayload): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#0f0f1a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0f0f1a;padding:32px 0;">
    <tr><td align="center">
      <table width="580" cellpadding="0" cellspacing="0" style="background:#13131f;border-radius:16px;overflow:hidden;border:1px solid #312e81;">

        <tr>
          <td style="background:linear-gradient(135deg,#4f46e5,#7c3aed);padding:24px 32px;">
            <h1 style="margin:0;color:#fff;font-size:20px;font-weight:800;">⚡ Rehman Electric</h1>
            <p style="margin:6px 0 0;color:#c7d2fe;font-size:13px;">New Contact Form Message</p>
          </td>
        </tr>

        <tr>
          <td style="padding:28px 32px;">
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="color:#94a3b8;font-size:13px;padding:6px 0;width:80px;">From</td>
                <td style="color:#e2e8f0;font-size:13px;font-weight:600;">${data.name}</td>
              </tr>
              <tr>
                <td style="color:#94a3b8;font-size:13px;padding:6px 0;">Email</td>
                <td style="font-size:13px;"><a href="mailto:${data.email}" style="color:#818cf8;text-decoration:none;">${data.email}</a></td>
              </tr>
              <tr>
                <td style="color:#94a3b8;font-size:13px;padding:6px 0;">Subject</td>
                <td style="color:#e2e8f0;font-size:13px;">${data.subject || "—"}</td>
              </tr>
            </table>

            <div style="margin-top:20px;background:#1e1b4b;border:1px solid #3730a3;border-radius:10px;padding:16px 20px;">
              <p style="margin:0 0 8px;color:#818cf8;font-size:11px;text-transform:uppercase;letter-spacing:0.08em;">Message</p>
              <p style="margin:0;color:#e2e8f0;font-size:14px;line-height:1.7;white-space:pre-wrap;">${data.message}</p>
            </div>
          </td>
        </tr>

        <tr>
          <td style="padding:16px 32px 24px;border-top:1px solid #1e1e2e;">
            <p style="margin:0;color:#475569;font-size:12px;text-align:center;">
              Sent via the Contact Us form on Rehman Electric &amp; Hardware Store
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`.trim();
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  if (!validate(body)) {
    return NextResponse.json({ error: "Name, email and message are required." }, { status: 422 });
  }

  const data = body as ContactPayload;

  const smtpUser = process.env.SMTP_USER ?? "";
  const smtpPass = process.env.SMTP_PASS ?? "";
  const adminEmail = process.env.ADMIN_EMAIL ?? smtpUser;

  if (!smtpUser || !smtpPass) {
    console.error("[contact/route] SMTP_USER or SMTP_PASS not set.");
    return NextResponse.json(
      { error: "Email service is not configured." },
      { status: 503 }
    );
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST ?? "smtp.gmail.com",
    port: parseInt(process.env.SMTP_PORT ?? "587", 10),
    secure: (process.env.SMTP_PORT ?? "587") === "465",
    auth: { user: smtpUser, pass: smtpPass },
  });

  try {
    await transporter.sendMail({
      from: `"Rehman Electric Store" <${smtpUser}>`,
      to: adminEmail,
      replyTo: data.email,
      subject: `📩 Contact: ${data.subject || "New message"} — from ${data.name}`,
      html: buildHtml(data),
    });
  } catch (err: unknown) {
    console.error("[contact/route] SMTP error:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Failed to send email. Please try again." }, { status: 500 });
  }

  return NextResponse.json({ success: true }, { status: 200 });
}
