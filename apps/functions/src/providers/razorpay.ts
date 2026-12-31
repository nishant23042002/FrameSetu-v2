import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { sql, type createDatabase } from "@framesetu/database";

type Database = ReturnType<typeof createDatabase>;

export function validSignature(body: Buffer, signature: string | null, secret: string) {
  if (!secret || !signature || !/^[a-f0-9]{64}$/.test(signature)) return false;
  return timingSafeEqual(createHmac("sha256", secret).update(body).digest(), Buffer.from(signature, "hex"));
}

export function verifyCheckout(order: string, payment: string, signature: string, secret: string) {
  return /^order_[A-Za-z0-9]+$/.test(order) && /^pay_[A-Za-z0-9]+$/.test(payment) &&
    validSignature(Buffer.from(order + "|" + payment), signature, secret);
}

export async function createRenewal(db: Database, session: string, offer: string, confirmedPaise: number) {
  const { rows: [order] } = await sql<{ id: string; amount: number; provider_order: string | null }>`
    INSERT INTO operations.orders (offer, account, amount)
    SELECT o.id, o.account, o.base_paise + o.tax_paise FROM operations.renewal_offers o
    JOIN operations.publications p ON p.account = o.account
    JOIN creator_auth.sessions s ON s.account = o.account
    JOIN creator_auth.studio_access a ON a.account = p.account AND a.revision = p.revision
    JOIN creator_auth.submissions r ON r.account = a.account AND r.revision = a.revision
    WHERE o.id = ${offer} AND o.expires_at > now() AND o.revoked_at IS NULL
      AND s.token = ${session} AND s.verified_at > now() - interval '15 minutes' AND s.last_seen > now() - interval '15 minutes'
      AND s.created > now() - interval '12 hours' AND o.base_paise + o.tax_paise = ${confirmedPaise}
      AND p.enabled AND p.verified AND NOT p.suspended AND r.outcome = 'approved' AND r.withdrawn_at IS NULL AND r.archived_at IS NULL
    ON CONFLICT (offer) DO NOTHING RETURNING id, amount, provider_order`.execute(db);
  if (!order) {
    const { rows: [previous] } = await sql<{ provider_order: string; amount: number }>`
      SELECT o.provider_order, o.amount FROM operations.orders o
      JOIN creator_auth.sessions s ON s.account = o.account
      JOIN operations.publications p ON p.account = o.account
      JOIN operations.renewal_offers f ON f.id = o.offer
      JOIN creator_auth.studio_access a ON a.account = p.account AND a.revision = p.revision
      JOIN creator_auth.submissions r ON r.account = a.account AND r.revision = a.revision
      WHERE r.outcome = 'approved' AND r.withdrawn_at IS NULL AND r.archived_at IS NULL AND o.offer = ${offer} AND o.amount = ${confirmedPaise} AND s.token = ${session}
        AND s.verified_at > now() - interval '15 minutes' AND s.last_seen > now() - interval '15 minutes'
        AND s.created > now() - interval '12 hours' AND p.enabled AND p.verified AND NOT p.suspended
        AND f.revoked_at IS NULL AND f.expires_at > now() AND o.provider_order IS NOT NULL
        AND NOT EXISTS (SELECT 1 FROM operations.captures WHERE provider_order = o.provider_order)`.execute(db);
    if (!previous) throw new Error("Renewal unavailable");
    return previous.provider_order;
  }
  // A timed-out order stays reserved for reconciliation. Never issue a second order on an uncertain outcome.
  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000),
    headers: { Authorization: "Basic " + Buffer.from(process.env.RAZORPAY_KEY_ID + ":" + process.env.RAZORPAY_KEY_SECRET).toString("base64"),
      "Content-Type": "application/json" },
    body: JSON.stringify({ amount: order.amount, currency: "INR", receipt: order.id, partial_payment: false }),
  });
  if (!response.ok) throw new Error("Order unavailable");
  const result = await response.json();
  if (!/^order_[A-Za-z0-9]+$/.test(result.id) || result.amount !== order.amount ||
    result.currency !== "INR" || result.receipt !== order.id || result.status !== "created") throw new Error("Invalid order");
  await sql`UPDATE operations.orders SET provider_order = ${result.id} WHERE id = ${order.id}`.execute(db);
  return result.id as string;
}

export async function capture(db: Database, eventId: string, body: Buffer, merchant: string) {
  const event = JSON.parse(body.toString("utf8"));
  const payment = event.payload?.payment?.entity;
  if (!merchant || event.account_id !== merchant || event.event !== "payment.captured" ||
    !/^[a-zA-Z0-9_-]{1,128}$/.test(eventId) || !payment || payment.status !== "captured" ||
    payment.captured !== true || !/^pay_[a-zA-Z0-9]+$/.test(payment.id) ||
    !/^order_[a-zA-Z0-9]+$/.test(payment.order_id) || !Number.isSafeInteger(payment.amount) ||
    payment.amount < 1 || payment.amount > 2147483647 || !/^[A-Z]{3}$/.test(payment.currency)) {
    throw new Error("Invalid payment event");
  }
  const hash = createHash("sha256").update(body).digest("hex");
  return db.transaction().execute(async trx => {
    const { rows } = await sql`INSERT INTO operations.payment_events (event_id, payload_hash)
      VALUES (${eventId}, ${hash}) ON CONFLICT DO NOTHING RETURNING 1`.execute(trx);
    if (!rows.length) {
      const { rows: [prior] } = await sql<{ payload_hash: string }>`SELECT payload_hash FROM operations.payment_events
        WHERE event_id = ${eventId}`.execute(trx);
      if (prior?.payload_hash !== hash) throw new Error("Conflicting payment event");
      return "duplicate";
    }
    const { rows: [saved] } = await sql<{ state: string }>`INSERT INTO operations.captures (payment, provider_order, amount, currency, state)
      VALUES (${payment.id}, ${payment.order_id}, ${payment.amount}, ${payment.currency}, CASE WHEN EXISTS (
        SELECT 1 FROM operations.orders o JOIN operations.publications p ON p.account = o.account
        JOIN operations.renewal_offers f ON f.id = o.offer
        JOIN creator_auth.submissions r ON r.account = p.account AND r.revision = p.revision
        WHERE r.outcome = 'approved' AND r.withdrawn_at IS NULL AND r.archived_at IS NULL
          AND o.provider_order = ${payment.order_id} AND o.amount = ${payment.amount} AND ${payment.currency} = 'INR'
          AND p.enabled AND p.verified AND NOT p.suspended AND f.revoked_at IS NULL
      ) THEN 'reconcile' ELSE 'review' END)
      ON CONFLICT DO NOTHING RETURNING state`.execute(trx);
    // Captures are evidence. Only an independent eligibility and reconciliation decision can grant a period.
    return saved?.state ?? "duplicate";
  });
}
