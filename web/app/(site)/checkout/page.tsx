import { connection } from "next/server";
import { readBag } from "@/lib/cart";
import { getAddresses } from "@/lib/account";
import { createClient } from "@/lib/supabase/server";
import CheckoutPay from "@/components/shop/CheckoutPay";
import GuestCheckout from "@/components/shop/GuestCheckout";
import { inr } from "@/lib/format";

export default async function CheckoutPage() {
  await connection();
  const bag = await readBag();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const addresses = user ? await getAddresses() : [];

  const subtotal = bag.reduce((sum, item) => sum + item.price * item.qty, 0);
  const deliveryFee = 0;
  const total = subtotal + deliveryFee;

  return (
    <section className="col">
      <div className="w head">
        <h2>Checkout</h2>
      </div>
      <div className="w" style={{ display: "grid", gap: "16px", gridTemplateColumns: "1fr" }}>
        {user ? <CheckoutPay addresses={addresses} /> : <GuestCheckout />}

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
        </div>
      </div>
    </section>
  );
}
