import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requireUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

export async function getProfile() {
  const { supabase, user } = await requireUser();
  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  return { user, profile: data };
}

export async function getAddresses() {
  const { supabase } = await requireUser();
  const { data } = await supabase.from("addresses").select("*").order("is_default", { ascending: false }).order("created_at", { ascending: false });
  return data ?? [];
}

export async function getOrders() {
  const { supabase } = await requireUser();
  const { data } = await supabase.from("orders").select("id, order_no, status, total, created_at, payments(status)").order("created_at", { ascending: false });
  return data ?? [];
}

export async function getOrder(id: string) {
  const { supabase } = await requireUser();
  const { data: order } = await supabase.from("orders").select("*").eq("id", id).maybeSingle();
  if (!order) return null;
  const [{ data: items }, { data: payments }] = await Promise.all([
    supabase.from("order_items").select("*").eq("order_id", id),
    supabase.from("payments").select("*").eq("order_id", id),
  ]);
  return { order, items: items ?? [], payments: payments ?? [] };
}
