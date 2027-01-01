"use client";

import Link from "next/link";
import { useState } from "react";
import PayButton from "@/components/shop/PayButton";

const inputStyle = {
  width: "100%",
  padding: "8px 12px",
  border: "1px solid #ccc",
  borderRadius: "999px",
};

// Checkout form for visitors who are not signed in. The server checks every
// field again before it creates the order.
export default function GuestCheckout() {
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    pincode: "",
  });

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  return (
    <div style={{ background: "#fff", padding: "16px", borderRadius: "12px" }}>
      <h3 style={{ marginTop: 0 }}>Contact and delivery address</h3>
      <div style={{ display: "grid", gap: "8px" }}>
        <label>
          Full name
          <input name="full_name" autoComplete="name" value={form.full_name} onChange={set("full_name")} style={inputStyle} required />
        </label>
        <label>
          Email
          <input name="email" type="email" autoComplete="email" value={form.email} onChange={set("email")} style={inputStyle} required />
        </label>
        <label>
          Phone
          <input name="phone" type="tel" autoComplete="tel" inputMode="numeric" value={form.phone} onChange={set("phone")} style={inputStyle} required />
        </label>
        <label>
          Address line 1
          <input name="line1" autoComplete="address-line1" value={form.line1} onChange={set("line1")} style={inputStyle} required />
        </label>
        <label>
          Address line 2 (optional)
          <input name="line2" autoComplete="address-line2" value={form.line2} onChange={set("line2")} style={inputStyle} />
        </label>
        <label>
          City
          <input name="city" autoComplete="address-level2" value={form.city} onChange={set("city")} style={inputStyle} required />
        </label>
        <label>
          State
          <input name="state" autoComplete="address-level1" value={form.state} onChange={set("state")} style={inputStyle} required />
        </label>
        <label>
          Pincode
          <input name="pincode" autoComplete="postal-code" inputMode="numeric" pattern="[0-9]{6}" value={form.pincode} onChange={set("pincode")} style={inputStyle} required />
        </label>
      </div>
      <PayButton guest={form} label="Pay securely" />
      <p style={{ marginTop: "12px", color: "#666", fontSize: "0.9rem" }}>
        Have an account? <Link href="/login?next=/checkout" className="va">Sign in</Link>
      </p>
      <p style={{ color: "#666", fontSize: "0.85rem", margin: 0 }}>
        You do not need an account. Keep your order number to track the order later.
      </p>
    </div>
  );
}
