import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

// ─── Types ────────────────────────────────────────────────────────────────────

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

interface OrderPayload {
  name: string;
  email: string;
  address: string;
  items: OrderItem[];
  total: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Validates that all required payload fields are present and well-formed. */
function validatePayload(body: unknown): body is OrderPayload {
  if (!body || typeof body !== "object") return false;
  const b = body as Record<string, unknown>;
  return (
    typeof b.name === "string" && b.name.trim().length > 0 &&
    typeof b.email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email) &&
    typeof b.address === "string" && b.address.trim().length > 0 &&
    Array.isArray(b.items) && b.items.length > 0 &&
    typeof b.total === "number"
  );
}

/** Composes a richly formatted HTML email body for the administrator. */
function buildEmailHtml(order: OrderPayload): string {
  const itemRows = order.items
    .map(
      (item) => `
        <tr>
          <td style="padding:10px 14px;border-bottom:1px solid #1e1e2e;color:#e2e8f0;">${item.name}</td>
          <td style="padding:10px 14px;border-bottom:1px solid #1e1e2e;color:#e2e8f0;text-align:center;">${item.quantity}</td>
          <td style="padding:10px 14px;border-bottom:1px solid #1e1e2e;color:#e2e8f0;text-align:right;">PKR ${(item.price).toLocaleString()}</td>
          <td style="padding:10px 14px;border-bottom:1px solid #1e1e2e;color:#a5b4fc;font-weight:600;text-align:right;">PKR ${(item.price * item.quantity).toLocaleString()}</td>
        </tr>`
    )
    .join("");

  return `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#0f0f1a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0f0f1a;padding:32px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#13131f;border-radius:16px;overflow:hidden;border:1px solid #312e81;">

        <!-- Header -->
        <tr>
          <td style="background:linear-gradient(135deg,#4f46e5,#7c3aed);padding:28px 32px;">
            <h1 style="margin:0;color:#fff;font-size:22px;font-weight:800;letter-spacing:-0.5px;">⚡ Rehman Electric</h1>
            <p style="margin:6px 0 0;color:#c7d2fe;font-size:13px;">New Order Received</p>
          </td>
        </tr>

        <!-- Customer Info -->
        <tr>
          <td style="padding:28px 32px 0;">
            <h2 style="margin:0 0 16px;color:#fff;font-size:15px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;">Customer Details</h2>
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="color:#94a3b8;font-size:13px;padding:4px 0;width:110px;">Name</td>
                <td style="color:#e2e8f0;font-size:13px;font-weight:600;">${order.name}</td>
              </tr>
              <tr>
                <td style="color:#94a3b8;font-size:13px;padding:4px 0;">Email</td>
                <td style="color:#e2e8f0;font-size:13px;"><a href="mailto:${order.email}" style="color:#818cf8;text-decoration:none;">${order.email}</a></td>
              </tr>
              <tr>
                <td style="color:#94a3b8;font-size:13px;padding:4px 0;vertical-align:top;">Address</td>
                <td style="color:#e2e8f0;font-size:13px;">${order.address.replace(/\n/g, "<br>")}</td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Order Table -->
        <tr>
          <td style="padding:24px 32px 0;">
            <h2 style="margin:0 0 12px;color:#fff;font-size:15px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;">Order Items</h2>
            <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #1e1e2e;border-radius:10px;overflow:hidden;">
              <thead>
                <tr style="background:#1e1b4b;">
                  <th style="padding:10px 14px;text-align:left;color:#818cf8;font-size:11px;text-transform:uppercase;letter-spacing:0.08em;">Product</th>
                  <th style="padding:10px 14px;text-align:center;color:#818cf8;font-size:11px;text-transform:uppercase;letter-spacing:0.08em;">Qty</th>
                  <th style="padding:10px 14px;text-align:right;color:#818cf8;font-size:11px;text-transform:uppercase;letter-spacing:0.08em;">Unit Price</th>
                  <th style="padding:10px 14px;text-align:right;color:#818cf8;font-size:11px;text-transform:uppercase;letter-spacing:0.08em;">Subtotal</th>
                </tr>
              </thead>
              <tbody>${itemRows}</tbody>
            </table>
          </td>
        </tr>

        <!-- Total -->
        <tr>
          <td style="padding:16px 32px 0;">
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td></td>
                <td style="text-align:right;">
                  <div style="display:inline-block;background:#1e1b4b;border:1px solid #3730a3;border-radius:10px;padding:12px 20px;">
                    <span style="color:#94a3b8;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;">Order Total</span><br>
                    <span style="color:#a5b4fc;font-size:22px;font-weight:800;">PKR ${order.total.toLocaleString()}</span>
                  </div>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="padding:28px 32px;border-top:1px solid #1e1e2e;margin-top:24px;">
            <p style="margin:0;color:#475569;font-size:12px;text-align:center;">
              This is an automated notification from Rehman Electric &amp; Hardware Store.<br>
              Please process this order at your earliest convenience.
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`.trim();
}

// ─── Route handler ────────────────────────────────────────────────────────────

export async function POST(req: NextRequest): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!validatePayload(body)) {
    return NextResponse.json({ error: "Missing or invalid order fields." }, { status: 422 });
  }

  const order = body as OrderPayload;

  // Pull SMTP credentials from environment; fall back to Ethereal-style test account values
  // so the route doesn't crash in development without configuration.
  const smtpHost = process.env.SMTP_HOST ?? "smtp.gmail.com";
  const smtpPort = parseInt(process.env.SMTP_PORT ?? "587", 10);
  const smtpUser = process.env.SMTP_USER ?? "";
  const smtpPass = process.env.SMTP_PASS ?? "";
  const adminEmail = process.env.ADMIN_EMAIL ?? smtpUser;

  if (!smtpUser || !smtpPass) {
    // In production this should be a hard failure; log it and surface a clean error.
    console.error("[order/route] SMTP_USER or SMTP_PASS env vars are not set.");
    return NextResponse.json(
      { error: "Email service is not configured. Please set SMTP_USER and SMTP_PASS." },
      { status: 503 }
    );
  }

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: { user: smtpUser, pass: smtpPass },
  });

  try {
    await transporter.sendMail({
      from: `"Rehman Electric Store" <${smtpUser}>`,
      to: adminEmail,
      replyTo: order.email,
      subject: `🛒 New Order from ${order.name} — PKR ${order.total.toLocaleString()}`,
      html: buildEmailHtml(order),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown SMTP error";
    console.error("[order/route] Failed to send email:", message);
    return NextResponse.json({ error: "Failed to send confirmation email." }, { status: 500 });
  }

  return NextResponse.json({ success: true }, { status: 200 });
}
