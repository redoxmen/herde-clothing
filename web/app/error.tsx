"use client";

import * as Sentry from "@sentry/nextjs";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";

function getErrorId(error: unknown) {
  if (error && typeof error === "object" && "digest" in error) {
    const digest = (error as { digest?: unknown }).digest;
    if (typeof digest === "string") return digest;
  }
  return null;
}

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  const errorId = getErrorId(error);

  return (
    <main className="msg">
      <div>
        <div className="disc" aria-hidden="true">
          <Image src="/herde-symbol.png" alt="" width={375} height={500} />
        </div>
        <h1>Something went wrong.</h1>
        <p>Try again.</p>
        {errorId && <p className="msgid">Error id: {errorId}</p>}
        <div className="actions">
          <button type="button" className="cta" onClick={() => retry()}>
            Try again
          </button>
          <Link className="cta ghost" href="/">
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
