"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const SESSION_KEY = "herde-splash";

type Phase = "show" | "done" | "off";

// First visit to Home: disc and ring logo splash, once per session.
// Shows for at most 1.6 s. Skipped when "reduce motion" is on.
export default function Splash() {
  const [phase, setPhase] = useState<Phase>("show");

  useEffect(() => {
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      // Private mode: treat as not seen.
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduce || seen) {
      const off = window.setTimeout(() => setPhase("off"), 0);
      return () => window.clearTimeout(off);
    }

    const hide = window.setTimeout(() => {
      setPhase("done");
      try {
        window.sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        // Private mode: the splash will show again on the next load.
      }
    }, 900);
    const gone = window.setTimeout(() => setPhase("off"), 1620);

    return () => {
      window.clearTimeout(hide);
      window.clearTimeout(gone);
    };
  }, []);

  if (phase === "off") return null;

  return (
    <div className={phase === "done" ? "intro done" : "intro"} aria-hidden="true">
      <div className="disc">
        <svg viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="49.5" pathLength={314} />
        </svg>
        <Image src="/herde-symbol.png" alt="" width={375} height={500} priority />
      </div>
    </div>
  );
}
