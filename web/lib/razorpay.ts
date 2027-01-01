import crypto from "node:crypto";

const RAZORPAY_API = "https://api.razorpay.com/v1";

export function razorpayKeyId() {
  const key = process.env.RAZORPAY_KEY_ID;
  if (!key) throw new Error("Missing RAZORPAY_KEY_ID.");
  return key;
}

function razorpayKeySecret() {
  const key = process.env.RAZORPAY_KEY_SECRET;
  if (!key) throw new Error("Missing RAZORPAY_KEY_SECRET.");
  return key;
}

function authHeader() {
  return `Basic ${Buffer.from(`${razorpayKeyId()}:${razorpayKeySecret()}`).toString("base64")}`;
}

export type RazorpayOrder = {
  id: string;
  amount: number;
  currency: string;
  receipt: string;
};

export type RazorpayPayment = {
  id: string;
  order_id: string;
  amount: number;
  status: string;
  method?: string | null;
};

export async function createRazorpayOrder(amountPaise: number, receipt: string, notes: Record<string, string>) {
  const res = await fetch(`${RAZORPAY_API}/orders`, {
    method: "POST",
    headers: {
      Authorization: authHeader(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ amount: amountPaise, currency: "INR", receipt, notes }),
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Razorpay order failed: ${res.status} ${text}`);
  }

  return (await res.json()) as RazorpayOrder;
}

// Reads one payment from Razorpay. Returns null when Razorpay does not know it.
export async function fetchPayment(paymentId: string): Promise<RazorpayPayment | null> {
  const res = await fetch(`${RAZORPAY_API}/payments/${encodeURIComponent(paymentId)}`, {
    headers: { Authorization: authHeader() },
    cache: "no-store",
  });
  if (res.status === 404) return null;
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Razorpay payment fetch failed: ${res.status} ${text}`);
  }
  return (await res.json()) as RazorpayPayment;
}

// Reads every payment try for one Razorpay order.
export async function fetchOrderPayments(razorpayOrderId: string): Promise<RazorpayPayment[]> {
  const res = await fetch(`${RAZORPAY_API}/orders/${encodeURIComponent(razorpayOrderId)}/payments`, {
    headers: { Authorization: authHeader() },
    cache: "no-store",
  });
  if (res.status === 404) return [];
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Razorpay order payments fetch failed: ${res.status} ${text}`);
  }
  const data = (await res.json()) as { items?: RazorpayPayment[] };
  return data.items ?? [];
}

export function verifyCheckoutSignature(orderId: string, paymentId: string, signature: string) {
  const expected = crypto
    .createHmac("sha256", razorpayKeySecret())
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature || ""));
  } catch {
    return false;
  }
}

export function verifyWebhookSignature(rawBody: string, signature: string) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  if (!signature) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
  } catch {
    return false;
  }
}
