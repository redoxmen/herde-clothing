"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { rememberGuestOrder } from "@/lib/order-access";

export type TrackedOrder = {
  id: string;
  order_no: string;
  status: string;
  total: number;
  created_at: string;
  tracking_no: string | null;
  ship_name: string;
  ship_city: string;
  ship_state: string;
  needs_review: boolean;
};

export type TrackedItem = {
  id: string;
  name: string;
  size_label: string;
  qty: number;
  unit_price: number;
};

export type TrackResult = { error?: string; order?: TrackedOrder; items?: TrackedItem[] };

const PHONE_MATCH_ERROR = "No order found with these details. Check the order number and the phone number used for the order.";

// Finds an order by order number and the phone used on the order.
// Works for guests and for signed-in customers.
export async function trackOrderAction(orderNo: string, phone: string): Promise<TrackResult> {
  let no = orderNo.trim().toUpperCase();
  if (/^\d+$/.test(no)) no = `HRD-${no.padStart(4, "0")}`;
  const digits = phone.replace(/\D/g, "").slice(-10);

  if (no.length < 3) return { error: "Enter your order number, for example HRD-0001." };
  if (digits.length !== 10) return { error: "Enter the 10 digit phone number used for the order." };

  const admin = createAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select("id, order_no, status, total, created_at, tracking_no, ship_name, ship_city, ship_state, ship_phone, guest_phone, needs_review")
    .eq("order_no", no)
    .maybeSingle();
  if (!order) return { error: PHONE_MATCH_ERROR };

  const phones = [order.ship_phone, order.guest_phone]
    .filter((p): p is string => Boolean(p))
    .map((p) => p.replace(/\D/g, "").slice(-10));
  if (!phones.includes(digits)) return { error: PHONE_MATCH_ERROR };

  const { data: items } = await admin
    .from("order_items")
    .select("id, name, size_label, qty, unit_price")
    .eq("order_id", order.id);

  // A correct order number and phone is proof enough to open the order pages.
  await rememberGuestOrder(order.id);

  return {
    order: {
      id: order.id,
      order_no: order.order_no,
      status: order.status,
      total: order.total,
      created_at: order.created_at,
      tracking_no: order.tracking_no,
      ship_name: order.ship_name,
      ship_city: order.ship_city,
      ship_state: order.ship_state,
      needs_review: order.needs_review,
    },
    items: items ?? [],
  };
}
