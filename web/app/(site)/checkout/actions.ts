"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { clearBag } from "@/lib/cart";
import { startPaymentForBag, startPaymentForOrder, markOrderPaid } from "@/lib/orders";
import { verifyCheckoutSignature } from "@/lib/razorpay";

export async function startPaymentAction(addressId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Please sign in first." };
  try {
    const session = await startPaymentForBag(user.id, user.email ?? "", addressId);
    return { session };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Could not start payment." };
  }
}

export async function retryPaymentAction(orderId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Please sign in first." };
  try {
    const session = await startPaymentForOrder(user.id, user.email ?? "", orderId);
    return { session };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Could not start payment." };
  }
}

export async function verifyPaymentAction(
  orderId: string,
  razorpayOrderId: string,
  razorpayPaymentId: string,
  signature: string,
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Please sign in first." };

  try {
    if (!verifyCheckoutSignature(razorpayOrderId, razorpayPaymentId, signature)) {
      return { error: "Payment signature is not valid." };
    }
    const admin = createAdminClient();
    const { data: payment } = await admin
      .from("payments")
      .select("order_id, amount")
      .eq("razorpay_order_id", razorpayOrderId)
      .eq("order_id", orderId)
      .maybeSingle();
    if (!payment) return { error: "Payment record not found." };

    await markOrderPaid(orderId, razorpayPaymentId, razorpayOrderId, null);
    await clearBag();
    return { ok: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Could not confirm payment." };
  }
}
