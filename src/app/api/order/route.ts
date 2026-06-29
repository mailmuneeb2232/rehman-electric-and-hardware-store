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
  phone: string;
  whatsapp: string;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  paymentMethod: "cod" | "card";
  notes: string;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
}

// ─── Validation ───────────────────────────────────────────────────────────────

function validatePayload(body: unknown): body is OrderPayload {
  if (!body || typeof body !== "object") return false;
  const b = body as Record<string, unknown>;
  return (
    typeof b.name === "string" && b.name.trim().length > 0 &&
    typeof b.email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email) &&
    typeof b.phone === "string" && b.phone.trim().length > 0 &&
    typeof b.address === "string" && b.address.trim().length > 0 &&
    typeof b.city === "string" && b.city.trim().length > 0 &&
    typeof b.province === "string" && b.province.trim().length > 0 &&
    Array.isArray(b.items) && b.items.length > 0 &&
    typeof b.total === "number"
  );
}

// ─── Email HTML builder ───────────────────────────────────────────────────────

function buildEmailHtml(o: OrderPayload): string {
  const paymentBadge =
    o.paymentMethod === "cod"
      ? `<span style="background:#166534;color:#bbf7d0;padding:3px 10px;border-radius:20px;font-size:11px;font-weight:700;">💵 Cash on Delivery</span>`
      : `<span style="background:#1e3a5f;color:#bae6fd;padding:3px 10px;border-radius:20px;font-size:11px;font-weight:700;">💳 Card Payment</span>`;

  const itemRows = o.items
    .map(
      (item) => `
      <tr>
        <td style="padding:10px 14px;border-bottom:1px solid #1e1e2e;color:#e2e8f0;">${item.name}</td>
        <td style="padding:10px 14px;border-bottom:1px solid #1e1e2e;color:#e2e8f0;text-align:center;">${item.quantity}</td>
        <td style="padding:10px 14px;border-bottom:1px solid #1e1e2e;color:#e2e8f0;text-align:right;">PKR ${item.price.toLocaleString()}</td>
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
<table width="620" cellpadding="0" cellspacing="0" style="background:#13131f;border-radius:16px;overflow:hidden;border:1px solid #312e81;">

  <!-- Header -->
  <tr>
    <td style="background:linear-gradient(135deg,#4f46e5,#7c3aed);padding:28px 32px;">
      <table width="100%" cellpadding="0" cellspacing="0">
        <tr>
          <td>
            <h1 style="margin:0;color:#fff;font-size:22px;font-weight:800;letter-spacing:-0.5px;">⚡ Rehman Electric</h1>
            <p style="margin:6px 0 0;color:#c7d2fe;font-size:13px;">New Order Received</p>
          </td>
          <td style="text-align:right;vertical-align:top;">
            ${paymentBadge}
          </td>
        </tr>
      </table>
    </td>
  </tr>

  <!-- Customer Details -->
  <tr>
    <td style="padding:24px 32px 0;">
      <h2 style="margin:0 0 14px;color:#fff;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;border-bottom:1px solid #1e1e2e;padding-bottom:8px;">
        👤 Customer Details
      </h2>
      <table width="100%" cellpadding="0" cellspacing="4">
        <tr>
          <td style="color:#64748b;font-size:12px;width:130px;padding:4px 0;">Full Name</td>
          <td style="color:#e2e8f0;font-size:13px;font-weight:600;">${o.name}</td>
        </tr>
        <tr>
          <td style="color:#64748b;font-size:12px;padding:4px 0;">Email</td>
          <td style="font-size:13px;"><a href="mailto:${o.email}" style="color:#818cf8;text-decoration:none;">${o.email}</a></td>
        </tr>
        <tr>
          <td style="color:#64748b;font-size:12px;padding:4px 0;">Phone</td>
          <td style="color:#e2e8f0;font-size:13px;">${o.phone}</td>
        </tr>
        <tr>
          <td style="color:#64748b;font-size:12px;padding:4px 0;">WhatsApp</td>
          <td style="font-size:13px;">
            <a href="https://wa.me/${o.whatsapp.replace(/\D/g, "")}" style="color:#25d366;text-decoration:none;">
              ${o.whatsapp} 💬
            </a>
          </td>
        </tr>
      </table>
    </td>
  </tr>

  <!-- Delivery Address -->
  <tr>
    <td style="padding:20px 32px 0;">
      <h2 style="margin:0 0 14px;color:#fff;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;border-bottom:1px solid #1e1e2e;padding-bottom:8px;">
        📦 Delivery Address
      </h2>
      <table width="100%" cellpadding="0" cellspacing="4">
        <tr>
          <td style="color:#64748b;font-size:12px;width:130px;padding:4px 0;">Street</td>
          <td style="color:#e2e8f0;font-size:13px;">${o.address.split(",")[0] ?? o.address}</td>
        </tr>
        <tr>
          <td style="color:#64748b;font-size:12px;padding:4px 0;">City</td>
          <td style="color:#e2e8f0;font-size:13px;">${o.city}</td>
        </tr>
        <tr>
          <td style="color:#64748b;font-size:12px;padding:4px 0;">Province</td>
          <td style="color:#e2e8f0;font-size:13px;">${o.province}</td>
        </tr>
        ${o.postalCode ? `<tr>
          <td style="color:#64748b;font-size:12px;padding:4px 0;">Postal Code</td>
          <td style="color:#e2e8f0;font-size:13px;">${o.postalCode}</td>
        </tr>` : ""}
      </table>
    </td>
  </tr>

  <!-- Order Items -->
  <tr>
    <td style="padding:20px 32px 0;">
      <h2 style="margin:0 0 14px;color:#fff;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;border-bottom:1px solid #1e1e2e;padding-bottom:8px;">
        🛒 Order Items
      </h2>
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

  <!-- Pricing Breakdown -->
  <tr>
    <td style="padding:16px 32px 0;">
      <table width="100%" cellpadding="0" cellspacing="0">
        <tr><td></td>
          <td style="text-align:right;">
            <table cellpadding="0" cellspacing="0" style="display:inline-table;background:#1a1a2e;border:1px solid #2e2e4e;border-radius:12px;padding:14px 20px;min-width:200px;">
              <tr>
                <td style="color:#64748b;font-size:12px;padding:3px 0;">Subtotal</td>
                <td style="color:#e2e8f0;font-size:12px;text-align:right;">PKR ${o.subtotal.toLocaleString()}</td>
              </tr>
              <tr>
                <td style="color:#64748b;font-size:12px;padding:3px 0;">Shipping</td>
                <td style="font-size:12px;text-align:right;${o.shippingFee === 0 ? "color:#4ade80;" : "color:#e2e8f0;"}">
                  ${o.shippingFee === 0 ? "FREE" : `PKR ${o.shippingFee.toLocaleString()}`}
                </td>
              </tr>
              <tr>
                <td colspan="2" style="padding-top:8px;border-top:1px solid #2e2e4e;"></td>
              </tr>
              <tr>
                <td style="color:#94a3b8;font-size:12px;font-weight:600;padding:4px 0;">Total</td>
                <td style="color:#a5b4fc;font-size:20px;font-weight:800;text-align:right;">PKR ${o.total.toLocaleString()}</td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </td>
  </tr>

  <!-- Notes -->
  ${o.notes ? `
  <tr>
    <td style="padding:20px 32px 0;">
      <h2 style="margin:0 0 10px;color:#fff;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;border-bottom:1px solid #1e1e2e;padding-bottom:8px;">
        📝 Order Notes
      </h2>
      <p style="margin:0;color:#cbd5e1;font-size:13px;line-height:1.6;background:#1e1b4b;border:1px solid #3730a3;border-radius:10px;padding:12px 16px;">
        ${o.notes}
      </p>
    </td>
  </tr>` : ""}

  <!-- Footer -->
  <tr>
    <td style="padding:24px 32px;margin-top:20px;border-top:1px solid #1e1e2e;">
      <p style="margin:0;color:#475569;font-size:12px;text-align:center;">
        Automated notification · Rehman Electric &amp; Hardware Store<br>
        Please process this order and contact the customer on WhatsApp to confirm delivery.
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

  const smtpHost = process.env.SMTP_HOST ?? "smtp.gmail.com";
  const smtpPort = parseInt(process.env.SMTP_PORT ?? "587", 10);
  const smtpUser = process.env.SMTP_USER ?? "";
  const smtpPass = process.env.SMTP_PASS ?? "";
  const adminEmail = process.env.ADMIN_EMAIL ?? smtpUser;

  if (!smtpUser || !smtpPass) {
    console.error("[order/route] SMTP_USER or SMTP_PASS not configured.");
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
      subject: `🛒 New Order — ${order.name} | PKR ${order.total.toLocaleString()} | ${order.paymentMethod.toUpperCase()}`,
      html: buildEmailHtml(order),
    });
  } catch (err: unknown) {
    console.error("[order/route] SMTP error:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Failed to send confirmation email." }, { status: 500 });
  }

  return NextResponse.json({ success: true }, { status: 200 });
}
