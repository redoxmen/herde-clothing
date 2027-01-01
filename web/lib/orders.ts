import { createAdminClient } from "@/lib/supabase/admin";
import { readBag, removeBagItems } from "@/lib/cart";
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

// Details a guest enters at checkout. They are checked on the server.
export type GuestDetails = {
  full_name: string;
  email: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
};

type ShipTo = {
  full_name: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
};

type OrderItemInsert = {
  product_id: string;
  variant_id: string;
  name: string;
  size_label: string;
  unit_price: number;
  qty: number;
  image_path: string | null;
};

// Reads real prices and stock for the bag. The browser never sets a price.
async function buildBagOrderItems(admin: ReturnType<typeof createAdminClient>, bag: Awaited<ReturnType<typeof readBag>>) {
  const orderItems: OrderItemInsert[] = [];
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

  return { orderItems, subtotal };
}

// One path for signed-in and guest checkout: creates the order, holds stock,
// and creates the Razorpay order for the exact amount.
async function createOrderAndPayment(opts: {
  bag: Awaited<ReturnType<typeof readBag>>;
  ship: ShipTo;
  userId: string | null;
  email: string;
  guestEmail?: string | null;
  guestPhone?: string | null;
}): Promise<PaymentSession> {
  if (opts.bag.length === 0) throw new Error("Your bag is empty.");
  const admin = createAdminClient();
  const { orderItems, subtotal } = await buildBagOrderItems(admin, opts.bag);

  const deliveryFee = 0;
  const discount = 0;
  const total = subtotal + deliveryFee - discount;

  const { data: order, error: orderError } = await admin
    .from("orders")
    .insert({
      user_id: opts.userId,
      guest_email: opts.guestEmail ?? null,
      guest_phone: opts.guestPhone ?? null,
      status: "pending_payment",
      subtotal,
      delivery_fee: deliveryFee,
      discount,
      total,
      ship_name: opts.ship.full_name,
      ship_phone: opts.ship.phone,
      ship_line1: opts.ship.line1,
      ship_line2: opts.ship.line2,
      ship_city: opts.ship.city,
      ship_state: opts.ship.state,
      ship_pincode: opts.ship.pincode,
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

  let rzOrder;
  try {
    rzOrder = await createRazorpayOrder(total * 100, order.order_no, { order_id: order.id });
  } catch (e) {
    // No payment can start. Remove the order and its holds.
    await admin.from("orders").delete().eq("id", order.id);
    throw e;
  }
  const { error: payError } = await admin.from("payments").insert({
    order_id: order.id,
    razorpay_order_id: rzOrder.id,
    amount: total,
    status: "created",
  });
  if (payError) {
    await admin.from("orders").delete().eq("id", order.id);
    throw new Error(payError.message);
  }

  return {
    orderId: order.id,
    orderNo: order.order_no,
    razorpayOrderId: rzOrder.id,
    amount: total * 100,
    keyId: razorpayKeyId(),
    name: opts.ship.full_name,
    email: opts.email,
  };
}

export async function startPaymentForBag(userId: string, email: string, addressId: string): Promise<PaymentSession> {
  const bag = await readBag();
  const admin = createAdminClient();
  const { data: address } = await admin
    .from("addresses")
    .select("*")
    .eq("id", addressId)
    .eq("user_id", userId)
    .maybeSingle();
  if (!address) throw new Error("Please pick a valid delivery address.");

  return createOrderAndPayment({
    bag,
    userId,
    email,
    ship: {
      full_name: address.full_name,
      phone: address.phone,
      line1: address.line1,
      line2: address.line2,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
    },
  });
}

// Guest checkout: no login. The order stores guest_email and guest_phone.
export async function startGuestPayment(details: GuestDetails): Promise<PaymentSession> {
  const fullName = details.full_name.trim();
  const email = details.email.trim().toLowerCase();
  const phone = details.phone.trim();
  const phoneDigits = phone.replace(/\D/g, "").slice(-10);
  const line1 = details.line1.trim();
  const line2 = (details.line2 ?? "").trim();
  const city = details.city.trim();
  const state = details.state.trim();
  const pincode = details.pincode.trim();

  if (fullName.length < 2) throw new Error("Please enter your full name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Please enter a valid email address.");
  if (phoneDigits.length !== 10) throw new Error("Please enter a 10 digit phone number.");
  if (line1.length < 4) throw new Error("Please enter your address.");
  if (city.length < 2 || state.length < 2) throw new Error("Please enter your city and state.");
  if (!/^\d{6}$/.test(pincode)) throw new Error("Please enter a 6 digit pincode.");

  const bag = await readBag();
  return createOrderAndPayment({
    bag,
    userId: null,
    email,
    guestEmail: email,
    guestPhone: phoneDigits,
    ship: { full_name: fullName, phone, line1, line2: line2 || null, city, state, pincode },
  });
}

// Starts a new payment try for an unpaid order. Signed-in customers pass a
// userId. Guests pass null after the server checks the guest cookie.
export async function startPaymentForOrder(
  orderId: string,
  opts: { userId: string | null; email?: string },
): Promise<PaymentSession> {
  const admin = createAdminClient();
  let query = admin
    .from("orders")
    .select("id, order_no, total, status, ship_name, guest_email")
    .eq("id", orderId);
  query = opts.userId ? query.eq("user_id", opts.userId) : query.is("user_id", null);
  const { data: order } = await query.maybeSingle();
  if (!order) throw new Error("Order not found.");
  const row = order as OrderRow & { guest_email: string | null };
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
    email: opts.userId ? (opts.email ?? "") : (row.guest_email ?? ""),
  };
}

// Marks an order paid once, drops stock, and clears the holds. The database
// does the status change and the stock change in one step. Returns "paid",
// "needs_review" (stock is short), "already_paid", or "missing".
export async function markOrderPaid(
  orderId: string,
  razorpayPaymentId: string,
  razorpayOrderId: string,
  method: string | null,
): Promise<string> {
  const admin = createAdminClient();

  await admin
    .from("payments")
    .update({ status: "captured", razorpay_payment_id: razorpayPaymentId, method })
    .eq("razorpay_order_id", razorpayOrderId);

  const { data, error } = await admin.rpc("mark_order_paid", { p_order_id: orderId });
  if (error) throw new Error(error.message);
  return (data as string | null) ?? "missing";
}

// Removes the items of a paid order from the bag. Other items in the bag stay.
export async function removeOrderItemsFromBag(orderId: string) {
  const admin = createAdminClient();
  const { data: rows } = await admin
    .from("order_items")
    .select("qty, size_label, product_id")
    .eq("order_id", orderId);
  if (!rows || rows.length === 0) return;

  const productIds = [...new Set(rows.map((r) => r.product_id).filter((v): v is string => Boolean(v)))];
  if (productIds.length === 0) return;
  const { data: products } = await admin.from("products").select("id, slug").in("id", productIds);
  const slugById = new Map((products ?? []).map((p) => [p.id, p.slug]));

  const items = rows
    .map((r) => ({ slug: r.product_id ? (slugById.get(r.product_id) ?? "") : "", size: r.size_label, qty: r.qty }))
    .filter((i) => i.slug !== "");
  await removeBagItems(items);
}

// Asks Razorpay for the real payment state and settles the order from the answer.
// A cancelled order is checked too, so a late payment is recorded, not lost.
export async function settleOrderFromRazorpay(
  orderId: string,
): Promise<{ status: string; justPaid?: boolean; needsReview?: boolean }> {
  const admin = createAdminClient();
  const { data: order } = await admin.from("orders").select("id, status").eq("id", orderId).maybeSingle();
  if (!order) return { status: "missing" };
  if (order.status !== "pending_payment" && order.status !== "cancelled") return { status: order.status };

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
      const result = await markOrderPaid(orderId, captured.id, row.razorpay_order_id, captured.method ?? null);
      if (result === "paid" || result === "needs_review") {
        return { status: "paid", justPaid: true, needsReview: result === "needs_review" };
      }
      if (result === "already_paid") return { status: "paid", justPaid: false };
    }
  }
  return { status: order.status === "cancelled" ? "cancelled" : "pending_payment" };
}

// The 10-minute job: settle old pending orders from Razorpay, or cancel them
// after their holds have expired. Recent cancelled orders are checked too, so
// a payment that lands after a cancel is recorded.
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

  let lateRecovered = 0;
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { data: recentCancelled } = await admin
    .from("orders")
    .select("id")
    .eq("status", "cancelled")
    .gte("updated_at", since)
    .limit(20);
  for (const order of recentCancelled ?? []) {
    const res = await settleOrderFromRazorpay(order.id);
    if (res.justPaid) lateRecovered += 1;
  }

  return { checked: orders?.length ?? 0, settled, cancelled, lateRecovered };
}
