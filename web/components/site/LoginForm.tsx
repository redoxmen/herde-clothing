"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/browser";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawNext = searchParams.get("next") || "/";
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/";

  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const sendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
    setBusy(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    setStep("code");
    setMessage("We sent a 6 digit code to your email.");
  };

  const verifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    const supabase = createClient();
    const { error } = await supabase.auth.verifyOtp({ email, token: code, type: "email" });
    setBusy(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    router.push(next);
    router.refresh();
  };

  return (
    <div style={{ maxWidth: "420px", margin: "40px auto", padding: "24px", background: "#fff", borderRadius: "12px" }}>
      <h1 style={{ fontFamily: "var(--font-bodoni), serif", marginBottom: "16px" }}>Sign in</h1>

      {step === "email" ? (
        <form onSubmit={sendCode} style={{ display: "grid", gap: "12px" }}>
          <label>
            Email
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #ccc", borderRadius: "999px" }}
            />
          </label>
          <button type="submit" className="add" disabled={busy}>
            {busy ? "Sending..." : "Send code"}
          </button>
        </form>
      ) : (
        <form onSubmit={verifyCode} style={{ display: "grid", gap: "12px" }}>
          <label>
            6 digit code
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]{6}"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #ccc", borderRadius: "999px", letterSpacing: "4px", textAlign: "center" }}
            />
          </label>
          <button type="submit" className="add" disabled={busy}>
            {busy ? "Checking..." : "Verify"}
          </button>
          <button type="button" onClick={() => setStep("email")} style={{ background: "none", border: "none", color: "#00450E", cursor: "pointer" }}>
            Use a different email
          </button>
        </form>
      )}

      {message ? <p style={{ marginTop: "12px", color: "#666" }}>{message}</p> : null}
    </div>
  );
}
