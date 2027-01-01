import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getOrderForVisitor } from "@/lib/order-access";
import PayButton from "@/components/shop/PayButton";
import ConfirmingPayment from "@/components/shop/ConfirmingPayment";
import { inr } from "@/lib/format";

const STEPS = ["pending_payment", "paid", "packed", "shipped", "delivered"];

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ confirming?: string }>;
}) {
  await connection();
  const { id } = await params;
  const sp = await searchParams;
  const result = await getOrderForVisitor(id);
  if (!result) notFound();
  const { order, items } = result;

  const currentIndex = Math.max(0, STEPS.indexOf(order.status === "cancelled" ? "pending_payment" : order.status));
  const confirming = order.status === "pending_payment" && sp.confirming === "1";

  return (
    <section className="col">
      <div className="w head">
        <h2>Order {order.order_no}</h2>
      </div>
      <div className="w" style={{ display: "grid", gap: "16px" }}>
        {confirming ? (
          <div style={{ background: "#EEF5E8", padding: "12px 16px", borderRadius: "12px" }}>
            <strong>Confirming your payment...</strong>
            <p style={{ margin: "4px 0 0", color: "#666" }}>This page checks every 2 seconds for up to 60 seconds.</p>
            <ConfirmingPayment orderId={order.id} />
          </div>
        ) : null}

        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          {STEPS.map((step, i) => (
            <span key={step} style={{ padding: "4px 10px", borderRadius: "999px", background: i <= currentIndex ? "#00450E" : "#eee", color: i <= currentIndex ? "#fff" : "#666", fontSize: "0.85rem" }}>
              {step.replace(/_/g, " ")}
            </span>
          ))}
        </div>

        {order.status === "pending_payment" && !confirming ? (
          <div style={{ background: "#fff", padding: "16px", borderRadius: "12px" }}>
            <p style={{ marginTop: 0, color: "#b00020" }}>Payment is pending for this order.</p>
            <PayButton orderId={order.id} label="Pay now" />
          </div>
        ) : null}

        {order.tracking_no ? <p>Tracking: {order.tracking_no}</p> : null}

        <div style={{ display: "flex", gap: "14px", flexWrap: "wrap" }}>
          {["paid", "packed", "shipped", "delivered"].includes(order.status) ? (
            <Link href={`/orders/${order.id}/invoice`} className="va">View invoice</Link>
          ) : null}
          {order.status === "delivered" ? (
            <Link href={`/orders/${order.id}/return`} className="va">Request a return</Link>
          ) : null}
        </div>

        <div style={{ background: "#fff", padding: "16px", borderRadius: "12px" }}>
          <h3 style={{ marginTop: 0 }}>Items</h3>
          {items.map((item: { id: string; name: string; size_label: string; qty: number; unit_price: number }) => (
            <div key={item.id} style={{ display: "flex", justifyContent: "space-between", gap: "8px", padding: "6px 0", borderBottom: "1px solid #eee" }}>
              <span>{item.name} · {item.size_label} × {item.qty}</span>
              <span>{inr(item.unit_price * item.qty)}</span>
            </div>
          ))}
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: "8px" }}>
            <strong>Total</strong>
            <strong>{inr(order.total)}</strong>
          </div>
        </div>

        <div style={{ background: "#fff", padding: "16px", borderRadius: "12px" }}>
          <h3 style={{ marginTop: 0 }}>Delivery address</h3>
          <p style={{ margin: 0 }}>
            {order.ship_name}, {order.ship_phone}
            <br />
            {order.ship_line1}{order.ship_line2 ? `, ${order.ship_line2}` : ""}
            <br />
            {order.ship_city}, {order.ship_state} {order.ship_pincode}
          </p>
        </div>

        {order.needs_review ? (
          <p style={{ color: "#666" }}>We have your payment. Our team will contact you about this order.</p>
        ) : order.user_id && order.admin_note ? (
          <p style={{ color: "#666" }}>Note: {order.admin_note}</p>
        ) : null}
      </div>
    </section>
  );
}
