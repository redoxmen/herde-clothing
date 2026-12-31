import Link from "next/link";
import { connection } from "next/server";
import { getOrders } from "@/lib/account";

export default async function AccountOrdersPage() {
  await connection();
  const orders = await getOrders();

  const statusLabel = (s: string) => s.replace(/_/g, " ");

  return (
    <section className="col">
      <div className="w head">
        <h2>My orders</h2>
      </div>
      <div className="w" style={{ display: "grid", gap: "12px" }}>
        {orders.length === 0 ? (
          <p className="none">No orders yet.</p>
        ) : (
          orders.map((o: { id: string; order_no: string; status: string; total: number; created_at: string }) => (
            <Link key={o.id} href={`/orders/${o.id}`} style={{ display: "block", background: "#fff", padding: "12px 16px", borderRadius: "12px", textDecoration: "none", color: "inherit" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: "8px" }}>
                <strong>{o.order_no}</strong>
                <span>{statusLabel(o.status)}</span>
              </div>
              <div style={{ color: "#666", fontSize: "0.9rem", marginTop: "4px" }}>
                {new Date(o.created_at).toLocaleDateString("en-IN")} · ₹{Number(o.total).toLocaleString("en-IN")}
              </div>
            </Link>
          ))
        )}
      </div>
    </section>
  );
}
