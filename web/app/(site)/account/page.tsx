import { connection } from "next/server";
import { getProfile } from "@/lib/account";
import { updateProfileAction, signOutAction } from "./actions";

export default async function AccountPage() {
  await connection();
  const { user, profile } = await getProfile();

  return (
    <section className="col">
      <div className="w head">
        <h2>My account</h2>
      </div>
      <div className="w" style={{ display: "grid", gap: "16px", maxWidth: "560px" }}>
        <form action={updateProfileAction} style={{ display: "grid", gap: "12px", background: "#fff", padding: "16px", borderRadius: "12px" }}>
          <label>
            Name
            <input name="full_name" defaultValue={profile?.full_name ?? ""} style={{ width: "100%", padding: "8px 12px", border: "1px solid #ccc", borderRadius: "999px" }} />
          </label>
          <label>
            Phone
            <input name="phone" defaultValue={profile?.phone ?? ""} style={{ width: "100%", padding: "8px 12px", border: "1px solid #ccc", borderRadius: "999px" }} />
          </label>
          <p style={{ color: "#666", margin: 0 }}>Email: {user.email}</p>
          <button type="submit" className="add" style={{ width: "auto" }}>Save</button>
        </form>

        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <a href="/account/orders" className="va">My orders</a>
          <a href="/account/addresses" className="va">Addresses</a>
          <a href="/wishlist" className="va">Wishlist</a>
        </div>

        <form action={signOutAction}>
          <button type="submit" style={{ background: "none", border: "1px solid #ccc", padding: "8px 16px", borderRadius: "999px", cursor: "pointer" }}>
            Sign out
          </button>
        </form>
      </div>
    </section>
  );
}
