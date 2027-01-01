"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function ConfirmingPoller() {
  const router = useRouter();

  useEffect(() => {
    let count = 0;
    const timer = window.setInterval(() => {
      count += 1;
      router.refresh();
      if (count >= 10) window.clearInterval(timer);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [router]);

  return null;
}
