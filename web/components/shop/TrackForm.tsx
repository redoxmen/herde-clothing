"use client";

import Link from "next/link";
import { useState } from "react";
import { trackOrderAction, type TrackResult } from "@/app/(site)/track/actions";
import { inr } from "@/lib/format";

const inputStyle = {
  width: "100%",
  padding: "8px 12px",
  border: "1px solid #ccc",
  borderRadius: "999px",
};

const PAID_STATES = ["paid", "packed", "shipped", "delivered"];

export default function TrackForm() {
  const [orderNo, setOrderNo] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<TrackResult | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setResult(null);
    const res = await trackOrderAction(orderNo, phone);
    setBusy(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    setResult(res);
  };

  const order = result?.order;

  return (
    <div style={{ display: "grid", gap: "16px" }}>
      <form onSubmit={submit} style={{ display: "grid", gap: "10px", background: "#fff", padding: "16px", borderRadius: "12px", maxWidth: "560px" }}>
        <label>
          Order number
          <input
            name="order_no"
            placeholder="HRD-0001"
            value={orderNo}
            onChange={(e) => setOrderNo(e.target.value)}
            style={inputStyle}
            required
          />
        </label>
        <label>
          Phone number used for the order
          <input
            name="phone"
            type="tel"
            inputMode="numeric"
            placeholder="10 digit phone number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            style={inputStyle}
            required
          />
        </label>
        <button type="submit" className="add" disabled={busy} style={{ width: "auto" }}>
          {busy ? "Looking..." : "Track order"}
        </button>
        {error ? <p style={{ color: "#b00020", margin: 0, fontSize: "0.9rem" }} role="alert">{error}</p> : null}
      </form>

      {order ? (
        <div style={{ background: "#fff", padding: "16px", borderRadius: "12px", maxWidth: "560px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: "8px", flexWrap: "wrap" }}>
            <h3 style={{ margin: 0 }}>Order {order.order_no}</h3>
            <span style={{ padding: "4px 10px", borderRadius: "999px", background: "#EEF5E8", fontSize: "0.85rem" }}>
              {order.status.replace(/_/g, " ")}
            </span>
          </div>
          <p style={{ color: "#666", fontSize: "0.9rem", margin: "6px 0 12px" }}>
            Placed on {new Date(order.created_at).toLocaleDateString("en-IN")} · {inr(order.total)}
          </p>

          {order.tracking_no ? <p style={{ margin: "0 0 8px" }}>Tracking number: <strong>{order.tracking_no}</strong></p> : null}

          {(result?.items ?? []).map((item) => (
            <div key={item.id} style={{ display: "flex", justifyContent: "space-between", gap: "8px", padding: "6px 0", borderBottom: "1px solid #eee" }}>
              <span>{item.name} · {item.size_label} × {item.qty}</span>
              <span>{inr(item.unit_price * item.qty)}</span>
            </div>
          ))}

          {order.needs_review ? (
            <p style={{ color: "#666" }}>We have your payment. Our team will contact you about this order.</p>
          ) : null}

          <div style={{ display: "flex", gap: "14px", flexWrap: "wrap", marginTop: "12px" }}>
            <Link href={`/orders/${order.id}`} className="va">View order</Link>
            {PAID_STATES.includes(order.status) ? (
              <Link href={`/orders/${order.id}/invoice`} className="va">View invoice</Link>
            ) : null}
            {order.status === "delivered" ? (
              <Link href={`/orders/${order.id}/return`} className="va">Request a return</Link>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
