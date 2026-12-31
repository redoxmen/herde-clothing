"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function updateProfileAction(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  await supabase.from("profiles").update({
    full_name: String(formData.get("full_name") || ""),
    phone: String(formData.get("phone") || ""),
  }).eq("id", user.id);

  revalidatePath("/account");
}

export async function addAddressAction(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const isDefault = formData.get("is_default") === "on";
  if (isDefault) {
    await supabase.from("addresses").update({ is_default: false }).eq("user_id", user.id);
  }

  await supabase.from("addresses").insert({
    user_id: user.id,
    full_name: String(formData.get("full_name") || ""),
    phone: String(formData.get("phone") || ""),
    line1: String(formData.get("line1") || ""),
    line2: String(formData.get("line2") || "") || null,
    city: String(formData.get("city") || ""),
    state: String(formData.get("state") || ""),
    pincode: String(formData.get("pincode") || ""),
    is_default: isDefault,
  });

  revalidatePath("/account/addresses");
}

export async function updateAddressAction(id: string, formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const isDefault = formData.get("is_default") === "on";
  if (isDefault) {
    await supabase.from("addresses").update({ is_default: false }).eq("user_id", user.id);
  }

  await supabase.from("addresses").update({
    full_name: String(formData.get("full_name") || ""),
    phone: String(formData.get("phone") || ""),
    line1: String(formData.get("line1") || ""),
    line2: String(formData.get("line2") || "") || null,
    city: String(formData.get("city") || ""),
    state: String(formData.get("state") || ""),
    pincode: String(formData.get("pincode") || ""),
    is_default: isDefault,
  }).eq("id", id).eq("user_id", user.id);

  revalidatePath("/account/addresses");
}

export async function deleteAddressAction(id: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  await supabase.from("addresses").delete().eq("id", id).eq("user_id", user.id);
  revalidatePath("/account/addresses");
}

export async function setDefaultAddressAction(id: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  await supabase.from("addresses").update({ is_default: false }).eq("user_id", user.id);
  await supabase.from("addresses").update({ is_default: true }).eq("id", id).eq("user_id", user.id);
  revalidatePath("/account/addresses");
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
