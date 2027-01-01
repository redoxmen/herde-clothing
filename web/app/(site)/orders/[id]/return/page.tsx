import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getOrderForVisitor } from "@/lib/order-access";
import { getReturnsForOrder, getReturnWindowDays, isReturnWindowOpen } from "@/lib/returns";
import { submitReturnAction } from "./actions";

export const metadata = { title: "Return request · Herde Clothing" };

const REASONS = [
  "Size does not fit",
  "Wrong item received",
  "Item is damaged",
  "Item looks different from the photo",
  "Changed my mind",
  "Other",
];

const inputStyle = {
  width: "100%",
  padding: "8px 12px",
  border: "1px solid #ccc",
  borderRadius: "12px",
};

function statusLabel(s: string) {
  return s.replace(/_/g, " ");
}

export default async function ReturnPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await connection();
  const { id } = await params;
  const sp = await searchParams;
  const result = await getOrderForVisitor(id);
  if (!result) notFound();
  const { order, items } = result;

  const windowDays = await getReturnWindowDays();
  const open = isReturnWindowOpen(order, windowDays);
  const returns = await getReturnsForOrder(order.id);
  const existing = returns[0] ?? null;

  return (
    <section className="col">
      <div className="w head">
        <h2>Return request</h2>
      </div>
      <div className="w" style={{ display: "grid", gap: "16px", maxWidth: "640px" }}>
        <p style={{ margin: 0 }}>
          Order <strong>{order.order_no}</strong> · <Link href={`/orders/${order.id}`} className="va">Back to order</Link>
        </p>

        {sp.error ? (
          <p style={{ margin: 0, color: "#b00020" }} role="alert">{sp.error}</p>
        ) : null}

        {existing ? (
          <div style={{ background: "#fff", padding: "16px", borderRadius: "12px" }}>
            <h3 style={{ marginTop: 0 }}>Return request sent</h3>
            <p style={{ margin: "0 0 6px" }}>
              Status: <strong>{statusLabel(existing.status)}</strong>
            </p>
            {existing.reason ? <p style={{ margin: "0 0 6px", color: "#666" }}>Reason: {existing.reason}</p> : null}
            {existing.refund_amount ? <p style={{ margin: 0, color: "#666" }}>Refund: ₹{existing.refund_amount.toLocaleString("en-IN")}</p> : null}
            <p style={{ margin: "10px 0 0", color: "#666", fontSize: "0.9rem" }}>
              Our team will contact you about the next step.
            </p>
          </div>
        ) : order.status !== "delivered" ? (
          <div style={{ background: "#fff", padding: "16px", borderRadius: "12px" }}>
            <p style={{ margin: 0 }}>
              You can request a return after your order is delivered. This order is {statusLabel(order.status)}.
            </p>
          </div>
        ) : !open ? (
          <div style={{ background: "#fff", padding: "16px", borderRadius: "12px" }}>
            <p style={{ margin: 0 }}>
              The return window for this order is closed. Returns are open for {windowDays} days after delivery.
            </p>
          </div>
        ) : (
          <form action={submitReturnAction.bind(null, order.id)} style={{ display: "grid", gap: "12px", background: "#fff", padding: "16px", borderRadius: "12px" }}>
            <fieldset style={{ border: "none", padding: 0, margin: 0 }}>
              <legend style={{ fontWeight: 600, marginBottom: "8px" }}>Pick the items to return</legend>
              {items.map((item) => (
                <label key={item.id} style={{ display: "flex", gap: "8px", alignItems: "center", padding: "6px 0" }}>
                  <input type="checkbox" name="item" value={item.id} />
                  <span>{item.name} · {item.size_label} × {item.qty}</span>
                </label>
              ))}
            </fieldset>

            <label>
              Reason
              <select name="reason" required style={inputStyle} defaultValue="">
                <option value="" disabled>Pick a reason</option>
                {REASONS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </label>

            <label>
              More details (optional)
              <textarea name="note" rows={3} maxLength={300} style={inputStyle} />
            </label>

            <label>
              Photo (optional, up to 4 MB)
              <input name="photo" type="file" accept="image/*" style={{ display: "block", marginTop: "6px" }} />
            </label>

            <button type="submit" className="add" style={{ width: "auto" }}>Send return request</button>
          </form>
        )}
      </div>
    </section>
  );
}
