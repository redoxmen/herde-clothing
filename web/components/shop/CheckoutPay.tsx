"use client";

import { useState } from "react";
import PayButton from "@/components/shop/PayButton";

type Address = {
  id: string;
  full_name: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  is_default: boolean;
};

export default function CheckoutPay({ addresses }: { addresses: Address[] }) {
  const defaultId = addresses.find((a) => a.is_default)?.id ?? addresses[0]?.id ?? "";
  const [selected, setSelected] = useState(defaultId);

  return (
    <div style={{ background: "#fff", padding: "16px", borderRadius: "12px" }}>
      <h3 style={{ marginTop: 0 }}>Delivery address</h3>
      {addresses.length === 0 ? (
        <p>
          No saved address. <a href="/account/addresses" className="va">Add one</a>
        </p>
      ) : (
        <div style={{ display: "grid", gap: "8px" }}>
          {addresses.map((a) => (
            <label key={a.id} style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
              <input
                type="radio"
                name="address"
                checked={selected === a.id}
                onChange={() => setSelected(a.id)}
              />
              <span>
                <strong>{a.full_name}</strong> {a.is_default ? "(default)" : ""}
                <br />
                {a.line1}{a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.state} {a.pincode}
                <br />
                {a.phone}
              </span>
            </label>
          ))}
        </div>
      )}
      {addresses.length > 0 ? <PayButton addressId={selected} /> : null}
    </div>
  );
}
