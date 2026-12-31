"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

export type HeroItem = {
  name: string;
  price: string;
  image: string;
};

const SWING_OUT_MS = 520;

function Hanger() {
  return (
    <svg viewBox="0 0 120 54" fill="none" stroke="#C9A24D" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
      <path d="M60 3c9 0 8 12 0 12v8M60 23L10 52h100Z" />
    </svg>
  );
}

// Hanging dress on the hero: auto-plays, swaps on dot click, swipe, or tap.
export default function HeroCarousel({ items }: { items: HeroItem[] }) {
  const [current, setCurrent] = useState(0);
  const [leaving, setLeaving] = useState<{ index: number; dir: number; id: number } | null>(null);
  const [dir, setDir] = useState(1);
  const [userTurn, setUserTurn] = useState(0);

  const currentRef = useRef(0);
  const pointerX = useRef<number | null>(null);
  const outTimer = useRef<number | null>(null);
  const outId = useRef(0);

  const go = useCallback(
    (next: number, user: boolean) => {
      const count = items.length;
      const target = ((next % count) + count) % count;
      if (target === currentRef.current) return;

      const nextDir = target > currentRef.current ? 1 : -1;
      outId.current += 1;
      setLeaving({ index: currentRef.current, dir: nextDir, id: outId.current });
      if (outTimer.current) window.clearTimeout(outTimer.current);
      outTimer.current = window.setTimeout(() => setLeaving(null), SWING_OUT_MS);

      setDir(nextDir);
      currentRef.current = target;
      setCurrent(target);
      if (user) setUserTurn((n) => n + 1);
    },
    [items.length],
  );

  // Auto-advance. Every 5.8 s, or 12 s after the visitor picked a dress.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(
      () => {
        if (!document.hidden) go(currentRef.current + 1, false);
        else setUserTurn((n) => n + 1);
      },
      userTurn > 0 ? 12000 : 5800,
    );
    return () => window.clearTimeout(timer);
  }, [current, userTurn, go]);

  useEffect(() => {
    return () => {
      if (outTimer.current) window.clearTimeout(outTimer.current);
    };
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    pointerX.current = e.clientX;
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (pointerX.current === null) return;
    const dx = e.clientX - pointerX.current;
    pointerX.current = null;
    if (Math.abs(dx) > 40) go(currentRef.current + (dx < 0 ? 1 : -1), true);
    else if (Math.abs(dx) < 6) go(currentRef.current + 1, true);
  };

  const item = items[current];

  return (
    <>
      <div
        className="stage"
        role="group"
        aria-roledescription="carousel"
        aria-label="New arrivals"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      >
        {leaving && (
          <div
            key={`out-${leaving.id}`}
            className="hd out"
            aria-hidden="true"
            style={{ "--dir": -leaving.dir } as CSSProperties}
          >
            <Hanger />
            <Image src={items[leaving.index].image} alt="" width={376} height={509} sizes="380px" />
          </div>
        )}
        <div key={`in-${current}`} className="hd in" style={{ "--dir": dir } as CSSProperties}>
          <Hanger />
          <Image src={item.image} alt={item.name} width={376} height={509} sizes="380px" priority />
        </div>
      </div>

      <div className="cap" aria-live="polite">
        <b>{item.name}</b>
        <span>{item.price}</span>
      </div>

      <div className="dots">
        {items.map((it, i) => (
          <button
            key={it.name}
            type="button"
            className={i === current ? "on" : undefined}
            aria-label={it.name}
            aria-current={i === current ? "true" : undefined}
            onClick={() => go(i, true)}
          />
        ))}
      </div>
    </>
  );
}
