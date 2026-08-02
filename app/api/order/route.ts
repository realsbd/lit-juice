import { NextRequest } from "next/server";
import { Resend } from "resend";
import { FLAVORS, summarize, usd, type Cart, type FlavorId } from "@/lib/pricing";

const VALID_IDS = new Set<FlavorId>(FLAVORS.map((f) => f.id));
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface OrderBody {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  cart?: unknown;
}

function sanitizeCart(raw: unknown): Cart {
  const cart: Cart = {};
  if (raw && typeof raw === "object") {
    for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
      if (VALID_IDS.has(key as FlavorId) && typeof value === "number") {
        const qty = Math.max(0, Math.min(999, Math.floor(value)));
        if (qty > 0) cart[key as FlavorId] = qty;
      }
    }
  }
  return cart;
}

function esc(s: string): string {
  return s.replace(/[<>&"]/g, (c) =>
    ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c] as string)
  );
}

export async function POST(request: NextRequest) {
  let body: OrderBody;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const cart = sanitizeCart(body.cart);

  // --- Validation (server is the source of truth) ---
  const fieldErrors: Record<string, string> = {};
  if (name.length < 2) fieldErrors.name = "Tell us your name.";
  if (!EMAIL_RE.test(email)) fieldErrors.email = "Enter a valid email.";
  if (phone.replace(/\D/g, "").length < 7) fieldErrors.phone = "Enter a valid phone number.";

  const summary = summarize(cart);
  if (summary.totalBottles === 0) fieldErrors.cart = "Add at least one bottle.";

  if (Object.keys(fieldErrors).length > 0) {
    return Response.json({ ok: false, fieldErrors }, { status: 422 });
  }

  // --- Build shared order details ---
  const rows = summary.lines
    .map(
      (l) =>
        `<tr><td style="padding:6px 0;">${esc(l.name)} × ${l.qty}</td>` +
        `<td style="padding:6px 0;text-align:right;">${usd(l.lineTotal)}</td></tr>`
    )
    .join("");

  const summaryHtml = `
    <table style="width:100%;border-collapse:collapse;font-family:Arial,sans-serif;font-size:15px;color:#111;">
      ${rows}
      ${summary.free > 0 ? `<tr><td style="padding:6px 0;color:#0a7d33;">Bonus bottles × ${summary.free}</td><td style="padding:6px 0;text-align:right;color:#0a7d33;">FREE</td></tr>` : ""}
      ${summary.savings > 0 ? `<tr><td style="padding:6px 0;color:#0a7d33;">Volume discount</td><td style="padding:6px 0;text-align:right;color:#0a7d33;">−${usd(summary.savings)}</td></tr>` : ""}
      <tr><td style="padding:10px 0 0;border-top:1px solid #ddd;font-weight:bold;">Total (${summary.delivered} bottles${summary.free > 0 ? `, ${summary.totalBottles} paid` : ""})</td>
      <td style="padding:10px 0 0;border-top:1px solid #ddd;text-align:right;font-weight:bold;">${usd(summary.total)}</td></tr>
    </table>`;

  const textLines = summary.lines.map((l) => `  ${l.name} x ${l.qty} — ${usd(l.lineTotal)}`).join("\n");
  const freeLine = summary.free > 0 ? `\n  Bonus bottles x ${summary.free} — FREE` : "";
  const totalLine = `Total (${summary.delivered} bottles${summary.free > 0 ? `, ${summary.totalBottles} paid` : ""}): ${usd(summary.total)}`;

  // --- Send email (Resend). Degrade gracefully if not configured. ---
  const apiKey = process.env.RESEND_API_KEY;
  const owner = process.env.OWNER_EMAIL;
  const from = process.env.ORDER_FROM_EMAIL || "THE LIT JUIICE <onboarding@resend.dev>";

  if (!apiKey || !owner) {
    // Not configured yet — record it so nothing is lost, but let the order succeed.
    console.warn(
      "[order] RESEND_API_KEY/OWNER_EMAIL not set — email skipped. Order:",
      { name, email, phone, cart, total: summary.total }
    );
    return Response.json({ ok: true, emailed: false });
  }

  try {
    const resend = new Resend(apiKey);

    // 1) Notify the owner
    const ownerEmail = resend.emails.send({
      from,
      to: owner,
      replyTo: email,
      subject: `🍋 New order — ${name} · ${summary.delivered} bottles · ${usd(summary.total)}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;">
          <h2 style="margin:0 0 4px;">New JUIICE order</h2>
          <p style="margin:0 0 16px;color:#555;">
            <strong>${esc(name)}</strong><br/>
            ${esc(email)} · ${esc(phone)}
          </p>
          ${summaryHtml}
        </div>`,
      text: `New order from ${name}\n${email} · ${phone}\n\n${textLines}${freeLine}\n\n${totalLine}`,
    });

    // 2) Confirm to the customer
    const customerEmail = resend.emails.send({
      from,
      to: email,
      subject: "You're in — your THE LIT JUIICE order is locked 🍋",
      html: `
        <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;">
          <h2 style="margin:0 0 4px;">You're in, ${esc(name.split(" ")[0])}. 🍋</h2>
          <p style="margin:0 0 16px;color:#555;">
            We got your order and we'll reach out shortly to lock in delivery. Get ready to get litttyyy.
          </p>
          ${summaryHtml}
          <p style="margin:16px 0 0;color:#999;font-size:12px;">THE LIT JUIICE · Please drink responsibly · 21+</p>
        </div>`,
      text: `You're in, ${name}!\n\nYour order:\n${textLines}${freeLine}\n\n${totalLine}\n\nWe'll reach out shortly. — THE LIT JUIICE`,
    });

    const [ownerRes, customerRes] = await Promise.allSettled([ownerEmail, customerEmail]);

    const ownerErr = ownerRes.status === "rejected" ? ownerRes.reason : ownerRes.value.error;
    const customerErr =
      customerRes.status === "rejected" ? customerRes.reason : customerRes.value.error;

    // The customer confirmation is a nice-to-have — never fail the order over it.
    // (Notably, the onboarding@resend.dev test sender only delivers to your own
    // Resend account email, so this leg 403s until you verify a real domain.)
    if (customerErr) console.warn("[order] customer confirmation failed:", customerErr);

    // The owner notification is the order record — if it didn't land, the order is lost.
    if (ownerErr) throw ownerErr;

    return Response.json({ ok: true, emailed: true, confirmationSent: !customerErr });
  } catch (err) {
    console.error("[order] owner notification failed:", err);
    console.error("[order] unsent order:", { name, email, phone, cart, total: summary.total });
    return Response.json(
      { ok: false, error: "We couldn't place your order right now. Please try again." },
      { status: 502 }
    );
  }
}
