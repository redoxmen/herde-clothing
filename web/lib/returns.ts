import { createAdminClient } from "@/lib/supabase/admin";

// Days after delivery in which a customer can ask for a return.
// The admin can change this later with the settings key "returns": { "window_days": 7 }.
export const DEFAULT_RETURN_WINDOW_DAYS = 7;

export async function getReturnWindowDays() {
  const admin = createAdminClient();
  const { data } = await admin.from("settings").select("value").eq("key", "returns").maybeSingle();
  const value = (data?.value ?? {}) as { window_days?: number };
  const days = Number(value.window_days);
  return Number.isFinite(days) && days > 0 ? Math.floor(days) : DEFAULT_RETURN_WINDOW_DAYS;
}

// True while the return window is open for a delivered order.
export function isReturnWindowOpen(order: { status: string; updated_at: string }, windowDays: number) {
  if (order.status !== "delivered") return false;
  const delivered = new Date(order.updated_at).getTime();
  return Date.now() - delivered <= windowDays * 24 * 60 * 60 * 1000;
}

// All return requests for one order, newest first. Called only after the
// caller has checked that the visitor may see the order.
export async function getReturnsForOrder(orderId: string) {
  const admin = createAdminClient();
  const { data } = await admin
    .from("returns")
    .select("id, status, reason, refund_amount, created_at, return_items(id, order_item_id, qty)")
    .eq("order_id", orderId)
    .order("created_at", { ascending: false });
  return data ?? [];
}
