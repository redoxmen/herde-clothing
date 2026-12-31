import { connection } from "next/server";
import { readBag } from "@/lib/cart";
import { getHomeData } from "@/lib/catalog";
import { getAddresses } from "@/lib/account";
import { inr } from "@/lib/format";

export default async function CheckoutPage() {
  await connection();
  const bag = await readBag();
  const addresses = await getAddresses();

  const subtotal = bag.reduce((sum, item) => sum + item.price * item.qty, 0);
  const deliveryFee = 0;
  const total = subtotal + deliveryFee;

  return (
    <section className="col">
      <div className="w head">
        <h2>Checkout</h2>
      </div>
      <div className="w" style={{ display: "grid", gap: "16px", gridTemplateColumns: "1fr" }}>
        <div style={{ background: "#fff", padding: "16px", borderRadius: "12px" }}>
          <h3 style={{ marginTop: 0 }}>Delivery address</h3>
          {addresses.length === 0 ? (
            <p>
              No saved address. <a href="/account/addresses" className="va">Add one</a>
            </p>
          ) : (
            <div style={{ display: "grid", gap: "8px" }}>
              {addresses.map((a: { id: string; full_name: string; line1: string; line2: string | null; city: string; state: string; pincode: string; phone: string; is_default: boolean }) => (
                <label key={a.id} style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
                  <input type="radio" name="address" defaultChecked={a.is_default} />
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
        </div>

        <div style={{ background: "#fff", padding: "16px", borderRadius: "12px" }}>
          <h3 style={{ marginTop: 0 }}>Order summary</h3>
          {bag.map((item) => (
            <div key={`${item.slug}-${item.size}`} style={{ display: "flex", justifyContent: "space-between", padding: "4px 0" }}>
              <span>{item.name} · {item.size} × {item.qty}</span>
              <span>{inr(item.price * item.qty)}</span>
            </div>
          ))}
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: "8px" }}>
            <span>Subtotal</span>
            <span>{inr(subtotal)}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Delivery</span>
            <span>{inr(deliveryFee)}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 600, marginTop: "8px" }}>
            <span>Total</span>
            <span>{inr(total)}</span>
          </div>
          <button type="button" className="add" disabled style={{ marginTop: "12px", opacity: 0.6 }}>
            Pay securely (coming next)
          </button>
          <p style={{ color: "#666", fontSize: "0.85rem", marginTop: "8px" }}>
            Payment by UPI will be wired in the next step.
          </p>
        </div>
      </div>
    </section>
  );
}
