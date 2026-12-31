import Link from "next/link";
import Image from "next/image";
import { connection } from "next/server";
import { readBag } from "@/lib/cart";
import { getHomeData } from "@/lib/catalog";
import { updateBagQtyAction, removeFromBagAction } from "./actions";
import { inr } from "@/lib/format";

export default async function BagPage() {
  await connection();
  const bag = await readBag();
  const { products } = await getHomeData();
  const bySlug = new Map(products.map((p) => [p.slug, p]));

  const deliveryFee = 0;
  const subtotal = bag.reduce((sum, item) => sum + item.price * item.qty, 0);
  const total = subtotal + deliveryFee;

  return (
    <section className="col">
      <div className="w head">
        <h2>My bag</h2>
      </div>
      <div className="w" style={{ display: "grid", gap: "16px" }}>
        {bag.length === 0 ? (
          <p className="none">Your bag is empty.</p>
        ) : (
          <>
            {bag.map((item) => {
              const product = bySlug.get(item.slug);
              return (
                <div key={`${item.slug}-${item.size}`} style={{ display: "grid", gridTemplateColumns: "80px 1fr", gap: "12px", background: "#fff", padding: "12px", borderRadius: "12px" }}>
                  {product ? (
                    <Image src={product.image} alt={product.name} width={80} height={107} sizes="80px" style={{ borderRadius: "8px" }} />
                  ) : null}
                  <div>
                    <strong>{item.name}</strong>
                    <div style={{ color: "#666", fontSize: "0.9rem" }}>Size: {item.size} · {inr(item.price)}</div>
                    <form action={updateBagQtyAction.bind(null, item.slug, item.size)} style={{ display: "inline-flex", gap: "4px", alignItems: "center", marginTop: "6px" }}>
                      <input type="number" name="qty" min={0} defaultValue={item.qty} style={{ width: "60px", padding: "4px 8px" }} />
                      <button type="submit" className="add" style={{ width: "auto", padding: "4px 10px" }}>Update</button>
                    </form>
                    <form action={removeFromBagAction.bind(null, item.slug, item.size)} style={{ display: "inline", marginLeft: "8px" }}>
                      <button type="submit" style={{ background: "none", border: "none", color: "#b00020", cursor: "pointer" }}>Remove</button>
                    </form>
                  </div>
                </div>
              );
            })}

            <div style={{ background: "#fff", padding: "16px", borderRadius: "12px", maxWidth: "420px" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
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
              <div style={{ marginTop: "12px" }}>
                <label>
                  Coupon
                  <input type="text" placeholder="Enter code" style={{ width: "100%", padding: "8px 12px", border: "1px solid #ccc", borderRadius: "999px", marginTop: "4px" }} />
                </label>
              </div>
              <Link href="/checkout" className="cta" style={{ display: "inline-block", marginTop: "12px", textAlign: "center" }}>
                Checkout
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
