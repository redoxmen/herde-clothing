"use server";

import crypto from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { canAccessOrder } from "@/lib/order-access";
import { getReturnWindowDays, isReturnWindowOpen } from "@/lib/returns";

const MAX_PHOTO_BYTES = 4 * 1024 * 1024;

function fail(orderId: string, message: string): never {
  redirect(`/orders/${orderId}/return?error=${encodeURIComponent(message)}`);
}

// Creates a return request for a delivered order. Works for guests and for
// signed-in customers. Called from the return form on the order page.
export async function submitReturnAction(orderId: string, formData: FormData) {
  if (!(await canAccessOrder(orderId))) redirect("/login");

  const admin = createAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select("id, status, updated_at")
    .eq("id", orderId)
    .maybeSingle();
  if (!order) fail(orderId, "Order not found.");
  if (order.status !== "delivered") {
    fail(orderId, "You can request a return after your order is delivered.");
  }

  const windowDays = await getReturnWindowDays();
  if (!isReturnWindowOpen(order, windowDays)) {
    fail(orderId, "The return window for this order is closed.");
  }

  const { data: existing } = await admin.from("returns").select("id").eq("order_id", orderId).limit(1);
  if (existing && existing.length > 0) {
    fail(orderId, "A return request already exists for this order.");
  }

  const selectedIds = formData
    .getAll("item")
    .map(String)
    .filter(Boolean);
  if (selectedIds.length === 0) fail(orderId, "Pick at least one item to return.");

  const { data: orderItems } = await admin
    .from("order_items")
    .select("id, qty")
    .eq("order_id", orderId);
  const qtyById = new Map((orderItems ?? []).map((i) => [i.id, i.qty]));
  const picked = [...new Set(selectedIds)].filter((id) => qtyById.has(id));
  if (picked.length === 0) fail(orderId, "Pick at least one item to return.");

  const reasonValue = String(formData.get("reason") || "").trim();
  const note = String(formData.get("note") || "").trim();
  if (!reasonValue) fail(orderId, "Pick a reason for the return.");
  const reason = `${reasonValue}${note ? `: ${note}` : ""}`.slice(0, 500);

  // Photo is optional. Check the type and size before upload.
  let photoPath: string | null = null;
  const photo = formData.get("photo");
  if (photo instanceof File && photo.size > 0) {
    if (!photo.type.startsWith("image/")) fail(orderId, "The photo must be an image file.");
    if (photo.size > MAX_PHOTO_BYTES) fail(orderId, "The photo must be 4 MB or smaller.");
    const extFromName = photo.name.includes(".") ? photo.name.split(".").pop()!.toLowerCase() : "";
    const ext = /^[a-z0-9]{2,5}$/.test(extFromName) ? extFromName : photo.type === "image/png" ? "png" : "jpg";
    const path = `${orderId}/${crypto.randomUUID()}.${ext}`;
    const upload = await admin.storage.from("returns").upload(path, await photo.arrayBuffer(), {
      contentType: photo.type || "image/jpeg",
      upsert: false,
    });
    if (upload.error) fail(orderId, "Could not upload the photo. Try again.");
    photoPath = path;
  }

  const { data: created, error: returnError } = await admin
    .from("returns")
    .insert({ order_id: orderId, status: "requested", reason, photo_path: photoPath })
    .select("id")
    .single();
  if (returnError || !created) fail(orderId, "Could not save the return request. Try again.");

  const { error: itemsError } = await admin.from("return_items").insert(
    picked.map((id) => ({ return_id: created.id, order_item_id: id, qty: qtyById.get(id) ?? 1 })),
  );
  if (itemsError) {
    await admin.from("returns").delete().eq("id", created.id);
    fail(orderId, "Could not save the return request. Try again.");
  }

  revalidatePath(`/orders/${orderId}/return`);
  redirect(`/orders/${orderId}/return`);
}
