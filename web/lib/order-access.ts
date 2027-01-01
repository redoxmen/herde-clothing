import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

// Guest orders have no login. The browser keeps a list of the order ids it
// placed in an httpOnly cookie. Order ids are random UUIDs, so they cannot be
// guessed. Track order (order number + phone) also adds the order to this list.
const KEY = "herde-guest-orders";

export async function readGuestOrders(): Promise<string[]> {
  const store = await cookies();
  const raw = store.get(KEY)?.value;
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}

// Server actions only. Server Components cannot write cookies.
export async function rememberGuestOrder(orderId: string) {
  const store = await cookies();
  const list = await readGuestOrders();
  if (!list.includes(orderId)) list.push(orderId);
  store.set(KEY, JSON.stringify(list.slice(-20)), {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function isGuestOrder(orderId: string) {
  return (await readGuestOrders()).includes(orderId);
}

// True when the visitor may see this order: the signed-in owner, an admin,
// or a guest who placed it in this browser.
export async function canAccessOrder(orderId: string) {
  if (await isGuestOrder(orderId)) return true;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;
  const { data } = await supabase.from("orders").select("id").eq("id", orderId).maybeSingle();
  return Boolean(data);
}

// Reads one order for the signed-in owner or for the guest who placed it.
// Returns null when the visitor has no access to the order.
export async function getOrderForVisitor(id: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    const { data: order } = await supabase.from("orders").select("*").eq("id", id).maybeSingle();
    if (order) {
      const [{ data: items }, { data: payments }] = await Promise.all([
        supabase.from("order_items").select("*").eq("order_id", id),
        supabase.from("payments").select("*").eq("order_id", id),
      ]);
      return { order, items: items ?? [], payments: payments ?? [] };
    }
  }

  if (!(await isGuestOrder(id))) return null;
  const admin = createAdminClient();
  const { data: order } = await admin.from("orders").select("*").eq("id", id).maybeSingle();
  if (!order) return null;
  const [{ data: items }, { data: payments }] = await Promise.all([
    admin.from("order_items").select("*").eq("order_id", id),
    admin.from("payments").select("*").eq("order_id", id),
  ]);
  return { order, items: items ?? [], payments: payments ?? [] };
}
