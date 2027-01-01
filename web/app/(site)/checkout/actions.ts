"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  startPaymentForBag,
  startPaymentForOrder,
  startGuestPayment,
  markOrderPaid,
  settleOrderFromRazorpay,
  removeOrderItemsFromBag,
  type GuestDetails,
} from "@/lib/orders";
import { fetchPayment, verifyCheckoutSignature } from "@/lib/razorpay";
import { canAccessOrder, isGuestOrder, rememberGuestOrder } from "@/lib/order-access";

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

// Guest checkout. No login. Sets a cookie so the guest can open the order page.
export async function startGuestPaymentAction(details: GuestDetails) {
  try {
    const session = await startGuestPayment(details);
    await rememberGuestOrder(session.orderId);
    return { session };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Could not start payment." };
  }
}

export async function retryPaymentAction(orderId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user && !(await isGuestOrder(orderId))) return { error: "Please sign in first." };
  try {
    const session = user
      ? await startPaymentForOrder(orderId, { userId: user.id, email: user.email ?? "" })
      : await startPaymentForOrder(orderId, { userId: null });
    return { session };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Could not start payment." };
  }
}

// After Razorpay returns to the browser. The server asks Razorpay for the real
// payment state and settles the order from that answer, never from the browser.
export async function verifyPaymentAction(
  orderId: string,
  razorpayOrderId: string,
  razorpayPaymentId: string,
  signature: string,
) {
  if (!(await canAccessOrder(orderId))) return { error: "Please sign in first." };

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

    const live = await fetchPayment(razorpayPaymentId);
    if (
      !live ||
      live.status !== "captured" ||
      live.order_id !== razorpayOrderId ||
      live.amount !== payment.amount * 100
    ) {
      return { error: "Razorpay has not confirmed this payment yet." };
    }

    await markOrderPaid(orderId, live.id, razorpayOrderId, live.method ?? null);
    // Only the items of this order leave the bag. Other items stay.
    await removeOrderItemsFromBag(orderId);
    return { ok: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Could not confirm payment." };
  }
}

// The "Check again" button. It fetches the payment from Razorpay on the server.
export async function recheckPaymentAction(orderId: string): Promise<{ status: string; error?: string }> {
  if (!(await canAccessOrder(orderId))) return { status: "error", error: "Please sign in first." };

  try {
    const result = await settleOrderFromRazorpay(orderId);
    if (result.status === "paid") {
      if (result.justPaid) await removeOrderItemsFromBag(orderId);
      return { status: "paid" };
    }
    if (result.status === "cancelled") {
      return { status: "cancelled", error: "This order was cancelled. Start a new order to pay again." };
    }
    return {
      status: result.status,
      error: "Payment is not confirmed yet. Wait a minute and try again.",
    };
  } catch (e) {
    return { status: "error", error: e instanceof Error ? e.message : "Could not check the payment." };
  }
}
