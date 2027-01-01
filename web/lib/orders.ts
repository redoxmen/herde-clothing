import { createAdminClient } from "@/lib/supabase/admin";
import { readBag } from "@/lib/cart";
import { createRazorpayOrder, razorpayKeyId } from "@/lib/razorpay";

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

// Marks an order paid once, lowers stock, and records the payment.
export async function markOrderPaid(orderId: string, razorpayPaymentId: string, razorpayOrderId: string, method: string | null) {
  const admin = createAdminClient();

  await admin
    .from("payments")
    .update({ status: "captured", razorpay_payment_id: razorpayPaymentId, method })
    .eq("razorpay_order_id", razorpayOrderId);

  const { data: order } = await admin.from("orders").select("id, status").eq("id", orderId).maybeSingle();
  if (!order || order.status !== "pending_payment") return;

  const { data: items } = await admin
    .from("order_items")
    .select("variant_id, qty")
    .eq("order_id", orderId);

  for (const item of items ?? []) {
    if (!item.variant_id) continue;
    const { data: variant } = await admin
      .from("product_variants")
      .select("stock")
      .eq("id", item.variant_id)
      .maybeSingle();
    if (!variant) continue;
    const stock = Math.max(0, variant.stock - item.qty);
    await admin.from("product_variants").update({ stock }).eq("id", item.variant_id);
  }

  await admin.from("orders").update({ status: "paid" }).eq("id", orderId).eq("status", "pending_payment");
}
