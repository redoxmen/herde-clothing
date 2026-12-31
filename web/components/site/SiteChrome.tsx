"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import {
  ArrowIcon,
  BagIcon,
  CloseIcon,
  HeartIcon,
  SearchIcon,
} from "./icons";

const MENU_LINKS = [
  { no: "01", label: "Home", href: "/", photo: "/photos/burgundy-embroidered-tulle-dress.webp" },
  { no: "02", label: "Collections", href: "/collections", photo: "/photos/lilac-floral-tulle-dress.webp" },
  { no: "03", label: "New Arrivals", href: "/collections/new-arrivals", photo: "/photos/ivory-floral-party-dress.webp" },
  { no: "04", label: "Kids", href: "/shop", photo: "/photos/sage-green-bow-dress.webp" },
  { no: "05", label: "About Us", href: "/about", photo: "/photos/sage-peter-pan-collar-dress.webp" },
];

// Bag and wishlist counts arrive in later steps. Until then they show 0.
const BAG_COUNT = 0;
const WISHLIST_COUNT = 0;

export default function SiteChrome() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [slim, setSlim] = useState(false);
  const [photo, setPhoto] = useState(MENU_LINKS[0].photo);
  const menuRef = useRef<HTMLElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const lastY = useRef(0);

  // Header hides when scrolling down and shows when scrolling up.
  useEffect(() => {
    lastY.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setSlim(y > 120 && y > lastY.current);
      lastY.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // While the menu is open: lock page scroll, close on Escape, focus the close button.
  useEffect(() => {
    if (!menuOpen) return;
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    const focusTimer = window.setTimeout(() => closeBtnRef.current?.focus(), 120);
    return () => {
      root.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(focusTimer);
    };
  }, [menuOpen]);

  const openMenu = () => {
    const rect = menuBtnRef.current?.getBoundingClientRect();
    if (rect && menuRef.current) {
      menuRef.current.style.setProperty("--ox", `${rect.left + rect.width / 2}px`);
      menuRef.current.style.setProperty("--oy", `${rect.top + rect.height / 2}px`);
    }
    setPhoto(MENU_LINKS[0].photo);
    setSearchOpen(false);
    setMenuOpen(true);
  };

  const closeMenu = (refocus = true) => {
    setMenuOpen(false);
    if (refocus) menuBtnRef.current?.focus();
  };

  const toggleSearch = () => {
    const next = !searchOpen;
    setSearchOpen(next);
    setMenuOpen(false);
    if (next) window.setTimeout(() => searchInputRef.current?.focus(), 60);
  };

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header className={slim && !menuOpen ? "bar slim" : "bar"}>
        <div className="in">
          <div className="hcell">
            <button
              ref={menuBtnRef}
              id="menub"
              type="button"
              aria-expanded={menuOpen}
              aria-controls="menu"
              aria-label="Menu"
              onClick={() => (menuOpen ? closeMenu() : openMenu())}
            >
              <span className="hb" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            </button>
          </div>

          <Link href="/" className="lg" aria-label="Herde Clothing home">
            <Image
              className="lgw"
              src="/herde-logo.svg"
              alt="Herde Clothing"
              width={126}
              height={24}
              priority
            />
          </Link>

          <div className={searchOpen ? "searchcell open" : "searchcell"}>
            {searchOpen && (
              <form role="search" action="/search" method="get">
                <input
                  ref={searchInputRef}
                  id="q"
                  name="q"
                  type="search"
                  placeholder="Search dresses"
                  aria-label="Search dresses"
                  autoComplete="off"
                />
              </form>
            )}
          </div>

          <div className="ricons">
            <button
              type="button"
              aria-expanded={searchOpen}
              aria-label="Search"
              onClick={toggleSearch}
            >
              <SearchIcon />
            </button>
            <Link className="ib" href="/wishlist" aria-label="Wishlist">
              <HeartIcon />
              <span className="bd">{WISHLIST_COUNT}</span>
            </Link>
            <Link className="ib" href="/bag" aria-label="Bag">
              <BagIcon />
              <span className="bd">{BAG_COUNT}</span>
            </Link>
          </div>
        </div>
      </header>

      <nav
        id="menu"
        ref={menuRef}
        className={menuOpen ? "panel open" : "panel"}
        aria-label="Main menu"
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        <div className="mv-vis" aria-hidden="true">
          {MENU_LINKS.map((link) => (
            <Image
              key={link.href}
              className={photo === link.photo ? "on" : undefined}
              src={link.photo}
              alt=""
              width={376}
              height={509}
              sizes="(min-width: 900px) 50vw, 100vw"
            />
          ))}
        </div>

        <div className="mv-main">
          <div className="mv-top">
            <Image
              className="mv-logo"
              src="/herde-logo.svg"
              alt="Herde Clothing"
              width={211}
              height={40}
            />
            <button
              ref={closeBtnRef}
              className="mv-x"
              type="button"
              aria-label="Close menu"
              onClick={() => closeMenu()}
            >
              <CloseIcon size={22} />
            </button>
          </div>

          <ul className="mv-list">
            {MENU_LINKS.map((link, i) => (
              <li key={link.href} style={{ "--i": i } as CSSProperties}>
                <Link
                  href={link.href}
                  className={isActive(link.href) ? "act" : undefined}
                  onMouseEnter={() => setPhoto(link.photo)}
                  onFocus={() => setPhoto(link.photo)}
                  onClick={() => closeMenu(false)}
                >
                  <span className="n">{link.no}</span>
                  <span className="t">{link.label}</span>
                  <ArrowIcon className="ar" size={26} />
                </Link>
              </li>
            ))}
          </ul>

          <div className="mv-sec">
            <Link href="/bag" onClick={() => closeMenu(false)}>
              My bag
            </Link>
            <Link href="/collections/occasion-wear" onClick={() => closeMenu(false)}>
              Occasion wear
            </Link>
          </div>

          <Link
            className="mv-promo"
            href="/shop"
            onClick={() => closeMenu(false)}
            onMouseEnter={() => setPhoto("/photos/blush-pink-bow-dress.webp")}
          >
            <span className="pi">
              <Image
                src="/photos/blush-pink-bow-dress.webp"
                alt=""
                width={376}
                height={509}
                sizes="150px"
              />
            </span>
            <span className="pt">
              <em>Kids collection</em>
              <b>Little Style. Big Smiles.</b>
              <u>
                Explore Collection <ArrowIcon size={16} />
              </u>
            </span>
          </Link>
        </div>
      </nav>
    </>
  );
}
