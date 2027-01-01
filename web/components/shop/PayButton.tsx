"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  startPaymentAction,
  startGuestPaymentAction,
  retryPaymentAction,
  verifyPaymentAction,
} from "@/app/(site)/checkout/actions";
import type { GuestDetails } from "@/lib/orders";

type RazorpayResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayInstance = {
  open: () => void;
};

type RazorpayOptions = Record<string, unknown>;

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

type Session = {
  orderId: string;
  orderNo: string;
  razorpayOrderId: string;
  amount: number;
  keyId: string;
  name: string;
  email: string;
};

function loadCheckoutScript() {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function PayButton({
  addressId,
  orderId,
  guest,
  label = "Pay securely",
}: {
  addressId?: string;
  orderId?: string;
  guest?: GuestDetails;
  label?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const openCheckout = async (session: Session) => {
    const ready = await loadCheckoutScript();
    if (!ready || !window.Razorpay) {
      setError("Could not load Razorpay. Check your internet and try again.");
      setBusy(false);
      return;
    }

    const rzp = new window.Razorpay({
      key: session.keyId,
      amount: session.amount,
      currency: "INR",
      name: "Herde Clothing",
      description: `Order ${session.orderNo}`,
      order_id: session.razorpayOrderId,
      prefill: { name: session.name, email: session.email },
      theme: { color: "#00450E" },
      handler: async (response: RazorpayResponse) => {
        const res = await verifyPaymentAction(
          session.orderId,
          response.razorpay_order_id,
          response.razorpay_payment_id,
          response.razorpay_signature,
        );
        if (res.error) {
          setError(res.error);
          setBusy(false);
          return;
        }
        router.push(`/orders/${session.orderId}?confirming=1`);
        router.refresh();
      },
      modal: {
        ondismiss: () => setBusy(false),
      },
    });
    rzp.open();
  };

  const pay = async () => {
    setBusy(true);
    setError("");
    const res = guest
      ? await startGuestPaymentAction(guest)
      : orderId
        ? await retryPaymentAction(orderId)
        : addressId
          ? await startPaymentAction(addressId)
          : { error: "Pick an address first." };
    if ("error" in res && res.error) {
      setError(res.error);
      setBusy(false);
      return;
    }
    if ("session" in res && res.session) {
      await openCheckout(res.session);
    }
  };

  return (
    <div>
      <button type="button" className="add" onClick={pay} disabled={busy} style={{ marginTop: "12px" }}>
        {busy ? "Opening Razorpay..." : label}
      </button>
      {error ? <p style={{ color: "#b00020", marginTop: "8px", fontSize: "0.9rem" }}>{error}</p> : null}
      <p style={{ color: "#666", fontSize: "0.85rem", marginTop: "8px" }}>
        UPI, cards, and netbanking. Payments are confirmed by Razorpay.
      </p>
    </div>
  );
}
