"use server";

import { revalidatePath } from "next/cache";
import { addToBagCookie, updateBagQty, removeFromBag } from "@/lib/cart";

export async function addToBagAction(slug: string, size: string, qty = 1) {
  await addToBagCookie(slug, size, qty);
  revalidatePath("/");
  revalidatePath("/bag");
}

export async function updateBagQtyAction(slug: string, size: string, qty: number) {
  await updateBagQty(slug, size, qty);
  revalidatePath("/bag");
  revalidatePath("/checkout");
}

export async function removeFromBagAction(slug: string, size: string) {
  await removeFromBag(slug, size);
  revalidatePath("/bag");
  revalidatePath("/checkout");
}
