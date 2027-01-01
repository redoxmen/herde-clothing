import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { markOrderPaid } from "@/lib/orders";
import { verifyWebhookSignature } from "@/lib/razorpay";

type PaymentEntity = {
  id?: string;
  order_id?: string;
  amount?: number;
  method?: string;
  status?: string;
};

type RefundEntity = {
  id?: string;
  payment_id?: string;
  amount?: number;
};

type WebhookBody = {
  id?: string;
  event?: string;
  payload?: {
    payment?: { entity?: PaymentEntity };
    refund?: { entity?: RefundEntity };
  };
};

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature") ?? "";

  if (!verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Bad signature" }, { status: 400 });
  }

  let body: WebhookBody;
  try {
    body = JSON.parse(rawBody) as WebhookBody;
  } catch {
    return NextResponse.json({ error: "Bad JSON" }, { status: 400 });
  }

  const admin = createAdminClient();
  const eventId = request.headers.get("x-razorpay-event-id") || body.id || `${body.event}-${Date.now()}`;
  const eventType = body.event ?? "unknown";

  // Ignore a repeat event with the same event id.
  const { error: eventError } = await admin.from("payment_events").insert({
    event_id: eventId,
    type: eventType,
    payload: body as never,
  });
  if (eventError) {
    if (eventError.code === "23505") return NextResponse.json({ ok: true, duplicate: true });
    return NextResponse.json({ error: eventError.message }, { status: 500 });
  }

  const payment = body.payload?.payment?.entity;

  if (eventType === "payment.captured" || eventType === "order.paid") {
    if (!payment?.id || !payment.order_id || typeof payment.amount !== "number") {
      return NextResponse.json({ ok: true, ignored: true });
    }
    const { data: row } = await admin
      .from("payments")
      .select("order_id, amount")
      .eq("razorpay_order_id", payment.order_id)
      .maybeSingle();

    if (!row) return NextResponse.json({ ok: true, ignored: true });
    if (payment.amount !== row.amount * 100) {
      return NextResponse.json({ error: "Amount mismatch" }, { status: 400 });
    }
    await markOrderPaid(row.order_id, payment.id, payment.order_id, payment.method ?? null);
    return NextResponse.json({ ok: true });
  }

  if (eventType === "payment.failed") {
    if (payment?.order_id) {
      await admin.from("payments").update({ status: "failed" }).eq("razorpay_order_id", payment.order_id);
    }
    return NextResponse.json({ ok: true });
  }

  if (eventType === "refund.processed") {
    const refund = body.payload?.refund?.entity;
    if (refund?.payment_id) {
      const { data: row } = await admin
        .from("payments")
        .select("id")
        .eq("razorpay_payment_id", refund.payment_id)
        .maybeSingle();
      if (row) {
        await admin.from("payments").update({ status: "refunded" }).eq("id", row.id);
      }
    }
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ ok: true });
}
