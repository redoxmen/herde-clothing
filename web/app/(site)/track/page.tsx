import TrackForm from "@/components/shop/TrackForm";

export const metadata = { title: "Track order · Herde Clothing" };

export default function TrackPage() {
  return (
    <section className="col">
      <div className="w head">
        <h2>Track order</h2>
      </div>
      <div className="w">
        <p style={{ color: "#666", marginTop: 0 }}>
          Enter your order number and the phone number used for the order. You do not need to sign in.
        </p>
        <TrackForm />
      </div>
    </section>
  );
}
