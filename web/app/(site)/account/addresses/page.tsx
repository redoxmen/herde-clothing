import { connection } from "next/server";
import { getAddresses } from "@/lib/account";
import {
  addAddressAction,
  updateAddressAction,
  deleteAddressAction,
  setDefaultAddressAction,
} from "../actions";

export default async function AddressesPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  await connection();
  const sp = await searchParams;
  const addresses = await getAddresses();
  const editing = sp.edit ? addresses.find((a: { id: string }) => a.id === sp.edit) : null;

  const inputStyle = { width: "100%", padding: "8px 12px", border: "1px solid #ccc", borderRadius: "999px" };

  return (
    <section className="col">
      <div className="w head">
        <h2>Addresses</h2>
      </div>

      <div className="w" style={{ display: "grid", gap: "16px" }}>
        <form action={editing ? updateAddressAction.bind(null, editing.id) : addAddressAction} style={{ display: "grid", gap: "10px", background: "#fff", padding: "16px", borderRadius: "12px", maxWidth: "560px" }}>
          <h3 style={{ margin: 0 }}>{editing ? "Edit address" : "Add address"}</h3>
          <input name="full_name" placeholder="Full name" defaultValue={editing?.full_name ?? ""} required style={inputStyle} />
          <input name="phone" placeholder="Phone" defaultValue={editing?.phone ?? ""} required style={inputStyle} />
          <input name="line1" placeholder="Address line 1" defaultValue={editing?.line1 ?? ""} required style={inputStyle} />
          <input name="line2" placeholder="Address line 2 (optional)" defaultValue={editing?.line2 ?? ""} style={inputStyle} />
          <input name="city" placeholder="City" defaultValue={editing?.city ?? ""} required style={inputStyle} />
          <input name="state" placeholder="State" defaultValue={editing?.state ?? ""} required style={inputStyle} />
          <input name="pincode" placeholder="Pincode" defaultValue={editing?.pincode ?? ""} required style={inputStyle} />
          <label style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <input type="checkbox" name="is_default" defaultChecked={editing?.is_default ?? false} />
            Set as default
          </label>
          <div style={{ display: "flex", gap: "8px" }}>
            <button type="submit" className="add" style={{ width: "auto" }}>{editing ? "Save" : "Add"}</button>
            {editing ? <a href="/account/addresses" className="va">Cancel</a> : null}
          </div>
        </form>

        <div style={{ display: "grid", gap: "12px" }}>
          {addresses.length === 0 ? <p className="none">No addresses yet.</p> : null}
          {addresses.map((a: { id: string; full_name: string; phone: string; line1: string; line2: string | null; city: string; state: string; pincode: string; is_default: boolean }) => (
            <div key={a.id} style={{ background: "#fff", padding: "12px 16px", borderRadius: "12px" }}>
              <strong>{a.full_name}</strong> {a.is_default ? "(default)" : ""}
              <div style={{ color: "#666", fontSize: "0.9rem", marginTop: "4px" }}>
                {a.line1}{a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.state} {a.pincode}
                <br />
                {a.phone}
              </div>
              <div style={{ display: "flex", gap: "8px", marginTop: "8px", flexWrap: "wrap" }}>
                <a href={`/account/addresses?edit=${a.id}`} className="va">Edit</a>
                {!a.is_default ? (
                  <form action={setDefaultAddressAction.bind(null, a.id)} style={{ display: "inline" }}>
                    <button type="submit" style={{ background: "none", border: "none", color: "#00450E", cursor: "pointer" }}>Set default</button>
                  </form>
                ) : null}
                <form action={deleteAddressAction.bind(null, a.id)} style={{ display: "inline" }}>
                  <button type="submit" style={{ background: "none", border: "none", color: "#b00020", cursor: "pointer" }}>Delete</button>
                </form>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
