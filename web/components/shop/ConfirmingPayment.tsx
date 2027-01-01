"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { recheckPaymentAction } from "@/app/(site)/checkout/actions";

// Reads the order page every 2 seconds for up to 60 seconds while the payment
// is confirming. After that it offers "Check again", which asks the server to
// fetch the payment state from Razorpay.
export default function ConfirmingPayment({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  useEffect(() => {
    let count = 0;
    const timer = window.setInterval(() => {
      count += 1;
      router.refresh();
      if (count >= 30) {
        window.clearInterval(timer);
        setDone(true);
      }
    }, 2000);
    return () => window.clearInterval(timer);
  }, [router]);

  const check = async () => {
    setBusy(true);
    setNote("");
    const res = await recheckPaymentAction(orderId);
    setBusy(false);
    if (res.status === "paid") {
      router.refresh();
      return;
    }
    setNote(res.error ?? "Payment is not confirmed yet. Wait a minute and try again.");
  };

  if (!done) return null;

  return (
    <div style={{ marginTop: "10px" }}>
      <button type="button" className="add" onClick={check} disabled={busy}>
        {busy ? "Checking..." : "Check again"}
      </button>
      {note ? <p style={{ margin: "6px 0 0", color: "#666" }}>{note}</p> : null}
    </div>
  );
}
