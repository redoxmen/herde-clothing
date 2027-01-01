import { createAdminClient } from "@/lib/supabase/admin";
import { readBag } from "@/lib/cart";
import { createRazorpayOrder, fetchOrderPayments, razorpayKeyId } from "@/lib/razorpay";

export type PaymentSession = {
  orderId: string;
  orderNo: string;
  razorpayOrderId: string;
  amount: number;
  keyId: string;
  name: string;
  email: string;
};

type OrderRow = {
  id: string;
  order_no: string;
  total: number;
  status: string;
  ship_name: string;
};

// Stock is held for this many minutes while the customer pays.
export const HOLD_MINUTES = 15;

export async function startPaymentForBag(userId: string, email: string, addressId: string): Promise<PaymentSession> {
  const bag = await readBag();
  if (bag.length === 0) throw new Error("Your bag is empty.");

  const admin = createAdminClient();
  const { data: address } = await admin
    .from("addresses")
    .select("*")
    .eq("id", addressId)
    .eq("user_id", userId)
    .maybeSingle();
  if (!address) throw new Error("Please pick a valid delivery address.");

  const orderItems: {
    product_id: string;
    variant_id: string;
    name: string;
    size_label: string;
    unit_price: number;
    qty: number;
    image_path: string | null;
  }[] = [];
  let subtotal = 0;

  for (const item of bag) {
    const { data: product } = await admin
      .from("products")
      .select("id, name, price, is_active")
      .eq("slug", item.slug)
      .eq("is_active", true)
      .maybeSingle();
    if (!product) throw new Error(`${item.name} is no longer available.`);

    const { data: variant } = await admin
      .from("product_variants")
      .select("id, stock")
      .eq("product_id", product.id)
      .eq("size_label", item.size)
      .maybeSingle();
    if (!variant) throw new Error(`${product.name} size ${item.size} is not available.`);
    if (variant.stock < item.qty) throw new Error(`Only ${variant.stock} left of ${product.name} size ${item.size}.`);

    const { data: image } = await admin
      .from("product_images")
      .select("storage_path")
      .eq("product_id", product.id)
      .order("position", { ascending: true })
      .limit(1)
      .maybeSingle();

    subtotal += product.price * item.qty;
    orderItems.push({
      product_id: product.id,
      variant_id: variant.id,
      name: product.name,
      size_label: item.size,
      unit_price: product.price,
      qty: item.qty,
      image_path: image?.storage_path ?? null,
    });
  }

  const deliveryFee = 0;
  const discount = 0;
  const total = subtotal + deliveryFee - discount;

  const { data: order, error: orderError } = await admin
    .from("orders")
    .insert({
      user_id: userId,
      status: "pending_payment",
      subtotal,
      delivery_fee: deliveryFee,
      discount,
      total,
      ship_name: address.full_name,
      ship_phone: address.phone,
      ship_line1: address.line1,
      ship_line2: address.line2,
      ship_city: address.city,
      ship_state: address.state,
      ship_pincode: address.pincode,
    })
    .select("id, order_no, total, status, ship_name")
    .single();

  if (orderError || !order) throw new Error(orderError?.message ?? "Could not create order.");

  const { error: itemsError } = await admin
    .from("order_items")
    .insert(orderItems.map((item) => ({ ...item, order_id: order.id })));
  if (itemsError) throw new Error(itemsError.message);

  // Hold the stock before payment. The database checks stock and hold in one step.
  for (const item of orderItems) {
    const { data: held, error: holdError } = await admin.rpc("hold_stock", {
      p_variant_id: item.variant_id,
      p_order_id: order.id,
      p_qty: item.qty,
      p_minutes: HOLD_MINUTES,
    });
    if (holdError || held !== true) {
      await admin.from("orders").delete().eq("id", order.id);
      throw new Error(`${item.name} size ${item.size_label} is taken. Pick another size or try again in 15 minutes.`);
    }
  }

  const rzOrder = await createRazorpayOrder(total * 100, order.order_no, { order_id: order.id });
  const { error: payError } = await admin.from("payments").insert({
    order_id: order.id,
    razorpay_order_id: rzOrder.id,
    amount: total,
    status: "created",
  });
  if (payError) throw new Error(payError.message);

  return {
    orderId: order.id,
    orderNo: order.order_no,
    razorpayOrderId: rzOrder.id,
    amount: total * 100,
    keyId: razorpayKeyId(),
    name: address.full_name,
    email,
  };
}

export async function startPaymentForOrder(userId: string, email: string, orderId: string): Promise<PaymentSession> {
  const admin = createAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select("id, order_no, total, status, ship_name")
    .eq("id", orderId)
    .eq("user_id", userId)
    .maybeSingle();
  if (!order) throw new Error("Order not found.");
  const row = order as OrderRow;
  if (row.status !== "pending_payment") throw new Error("This order is not pending payment.");

  // Renew the hold for this try. The database rejects the try when the size is taken.
  const { data: items } = await admin
    .from("order_items")
    .select("variant_id, qty, name, size_label")
    .eq("order_id", row.id);
  for (const item of items ?? []) {
    if (!item.variant_id) continue;
    const { data: held, error: holdError } = await admin.rpc("hold_stock", {
      p_variant_id: item.variant_id,
      p_order_id: row.id,
      p_qty: item.qty,
      p_minutes: HOLD_MINUTES,
    });
    if (holdError || held !== true) {
      throw new Error(`${item.name} size ${item.size_label} is taken. This order can no longer be paid.`);
    }
  }

  const rzOrder = await createRazorpayOrder(row.total * 100, row.order_no, { order_id: row.id, retry: "1" });
  const { error: payError } = await admin.from("payments").insert({
    order_id: row.id,
    razorpay_order_id: rzOrder.id,
    amount: row.total,
    status: "created",
  });
  if (payError) throw new Error(payError.message);

  return {
    orderId: row.id,
    orderNo: row.order_no,
    razorpayOrderId: rzOrder.id,
    amount: row.total * 100,
    keyId: razorpayKeyId(),
    name: row.ship_name,
    email,
  };
}

// Marks an order paid once, drops stock, and clears the holds.
export async function markOrderPaid(orderId: string, razorpayPaymentId: string, razorpayOrderId: string, method: string | null) {
  const admin = createAdminClient();

  await admin
    .from("payments")
    .update({ status: "captured", razorpay_payment_id: razorpayPaymentId, method })
    .eq("razorpay_order_id", razorpayOrderId);

  // Only one caller can move the order out of pending_payment.
  const { data: updated } = await admin
    .from("orders")
    .update({ status: "paid" })
    .eq("id", orderId)
    .eq("status", "pending_payment")
    .select("id");
  if (!updated || updated.length === 0) return;

  const { error } = await admin.rpc("confirm_order_stock", { p_order_id: orderId });
  if (error) throw new Error(error.message);
}

// Asks Razorpay for the real payment state and settles the order from the answer.
export async function settleOrderFromRazorpay(orderId: string): Promise<{ status: string }> {
  const admin = createAdminClient();
  const { data: order } = await admin.from("orders").select("id, status").eq("id", orderId).maybeSingle();
  if (!order) return { status: "missing" };
  if (order.status !== "pending_payment") return { status: order.status };

  const { data: payments } = await admin
    .from("payments")
    .select("razorpay_order_id, amount")
    .eq("order_id", orderId);
  for (const row of payments ?? []) {
    if (!row.razorpay_order_id) continue;
    const list = await fetchOrderPayments(row.razorpay_order_id);
    const captured = list.find(
      (p) => p.status === "captured" && p.amount === row.amount * 100 && p.order_id === row.razorpay_order_id,
    );
    if (captured) {
      await markOrderPaid(orderId, captured.id, row.razorpay_order_id, captured.method ?? null);
      return { status: "paid" };
    }
  }
  return { status: "pending" };
}

// The 10-minute job: settle old pending orders from Razorpay, or cancel them
// after their holds have expired.
export async function reconcilePendingOrders() {
  const admin = createAdminClient();
  const cutoff = new Date(Date.now() - 2 * 60 * 1000).toISOString();
  const { data: orders, error } = await admin
    .from("orders")
    .select("id, created_at")
    .eq("status", "pending_payment")
    .lt("created_at", cutoff)
    .order("created_at", { ascending: true })
    .limit(50);
  if (error) throw new Error(error.message);

  let settled = 0;
  let cancelled = 0;
  for (const order of orders ?? []) {
    const res = await settleOrderFromRazorpay(order.id);
    if (res.status === "paid") {
      settled += 1;
      continue;
    }
    if (res.status !== "pending_payment") continue;
    const { data: wasCancelled, error: cancelError } = await admin.rpc("cancel_unpaid_order", { p_order_id: order.id });
    if (!cancelError && wasCancelled === true) cancelled += 1;
  }

  return { checked: orders?.length ?? 0, settled, cancelled };
}
