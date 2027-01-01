import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getOrderForVisitor } from "@/lib/order-access";
import PrintButton from "@/components/shop/PrintButton";
import { inr } from "@/lib/format";

export const metadata = { title: "Invoice · Herde Clothing" };

const PAID_STATES = ["paid", "packed", "shipped", "delivered"];

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const result = await getOrderForVisitor(id);
  if (!result) notFound();
  const { order, items, payments } = result;

  if (!PAID_STATES.includes(order.status)) {
    return (
      <section className="col">
        <div className="w head">
          <h2>Invoice</h2>
        </div>
        <div className="w">
          <p>Invoice is not ready yet. This order is not paid.</p>
          <Link href={`/orders/${order.id}`} className="va">Back to order</Link>
        </div>
      </section>
    );
  }

  const captured = payments.find((p) => p.status === "captured") ?? payments[0] ?? null;
  const cell: React.CSSProperties = { padding: "6px 8px", borderBottom: "1px solid #e5e5e5", textAlign: "left" };
  const num: React.CSSProperties = { ...cell, textAlign: "right" };

  return (
    <section className="col">
      <div className="w head no-print">
        <h2>Invoice</h2>
      </div>
      <div className="w" style={{ background: "#fff", padding: "24px", borderRadius: "12px", maxWidth: "760px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", flexWrap: "wrap" }}>
          <div>
            <h3 style={{ fontFamily: "var(--display)", margin: 0 }}>Herde Clothing</h3>
            <p style={{ margin: "4px 0 0", color: "#666", fontSize: "0.9rem" }}>
              Contact and seller details are added from the shop settings.
            </p>
          </div>
          <div style={{ textAlign: "right" }}>
            <strong>Invoice</strong>
            <br />
            <span style={{ fontSize: "0.9rem" }}>INV-{order.order_no}</span>
            <br />
            <span style={{ fontSize: "0.9rem", color: "#666" }}>
              {new Date(order.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
            </span>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginTop: "20px" }}>
          <div>
            <div style={{ fontSize: "0.8rem", color: "#666", textTransform: "uppercase", letterSpacing: "0.04em" }}>Billed to</div>
            <p style={{ margin: "4px 0 0" }}>
              {order.ship_name}
              <br />
              {order.ship_line1}{order.ship_line2 ? `, ${order.ship_line2}` : ""}
              <br />
              {order.ship_city}, {order.ship_state} {order.ship_pincode}
              <br />
              {order.ship_phone}
              {order.guest_email ? <><br />{order.guest_email}</> : null}
            </p>
          </div>
          <div>
            <div style={{ fontSize: "0.8rem", color: "#666", textTransform: "uppercase", letterSpacing: "0.04em" }}>Order details</div>
            <p style={{ margin: "4px 0 0" }}>
              Order: {order.order_no}
              <br />
              Status: {order.status.replace(/_/g, " ")}
              {captured?.razorpay_payment_id ? <><br />Payment: {captured.razorpay_payment_id}</> : null}
              {captured?.method ? <><br />Method: {captured.method}</> : null}
            </p>
          </div>
        </div>

        <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "20px", fontSize: "0.92rem" }}>
          <thead>
            <tr>
              <th style={{ ...cell, fontWeight: 600 }}>Item</th>
              <th style={{ ...cell, fontWeight: 600 }}>Size</th>
              <th style={{ ...num, fontWeight: 600 }}>Qty</th>
              <th style={{ ...num, fontWeight: 600 }}>Price</th>
              <th style={{ ...num, fontWeight: 600 }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td style={cell}>{item.name}</td>
                <td style={cell}>{item.size_label}</td>
                <td style={num}>{item.qty}</td>
                <td style={num}>{inr(item.unit_price)}</td>
                <td style={num}>{inr(item.unit_price * item.qty)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{ maxWidth: "280px", marginLeft: "auto", marginTop: "14px", display: "grid", gap: "4px", fontSize: "0.95rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Subtotal</span><span>{inr(order.subtotal)}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Delivery</span><span>{inr(order.delivery_fee)}</span>
          </div>
          {order.discount > 0 ? (
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Discount</span><span>−{inr(order.discount)}</span>
            </div>
          ) : null}
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 600, borderTop: "1px solid #ddd", paddingTop: "6px" }}>
            <span>Total paid</span><span>{inr(order.total)}</span>
          </div>
        </div>

        <p style={{ marginTop: "20px", color: "#666", fontSize: "0.85rem" }}>
          This is a computer generated invoice.
        </p>

        <div style={{ marginTop: "16px", display: "flex", gap: "14px", alignItems: "center" }}>
          <PrintButton />
          <Link href={`/orders/${order.id}`} className="va no-print">Back to order</Link>
        </div>
      </div>
    </section>
  );
}
