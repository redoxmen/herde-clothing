"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { notifyShopChange } from "@/components/shop/localShop";
import { updateBagQtyAction, removeFromBagAction } from "@/app/(site)/bag/actions";

export default function BagItemControls({ slug, size, qty }: { slug: string; size: string; qty: number }) {
  const router = useRouter();
  const [value, setValue] = useState(qty);
  const [pending, startTransition] = useTransition();

  const update = () => {
    startTransition(async () => {
      await updateBagQtyAction(slug, size, value);
      router.refresh();
      notifyShopChange();
    });
  };

  const remove = () => {
    startTransition(async () => {
      await removeFromBagAction(slug, size);
      router.refresh();
      notifyShopChange();
    });
  };

  return (
    <div style={{ display: "flex", gap: "8px", alignItems: "center", marginTop: "6px" }}>
      <input
        type="number"
        min={0}
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        style={{ width: "60px", padding: "4px 8px" }}
      />
      <button type="button" className="add" onClick={update} disabled={pending} style={{ width: "auto", padding: "4px 10px" }}>
        {pending ? "..." : "Update"}
      </button>
      <button type="button" onClick={remove} disabled={pending} style={{ background: "none", border: "none", color: "#b00020", cursor: "pointer" }}>
        Remove
      </button>
    </div>
  );
}
