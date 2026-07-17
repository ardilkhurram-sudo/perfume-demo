"use client";

import Link from "next/link";
import { useCart } from "./CartProvider";

export default function Header() {
  const { itemCount } = useCart();

  return (
    <header className="sticky top-0 z-40 border-b border-gold/20 bg-ink/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link href="/" className="group flex items-center gap-3">
          <span
            aria-hidden
            className="flex h-9 w-9 items-center justify-center rounded-full border border-gold text-gold transition group-hover:bg-gold group-hover:text-ink"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.3">
              <path d="M9 2h6M10 2v3.2c0 .5-.2 1-.6 1.4L7 9.4A3 3 0 0 0 6 11.6V20a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-8.4a3 3 0 0 0-1-2.2l-2.4-2.8a2 2 0 0 1-.6-1.4V2" />
              <path d="M7.5 13.5h9" />
            </svg>
          </span>
          <span className="font-display text-lg tracking-widest2 text-parchment">
            ARDIL&apos;S <span className="text-gold">SCENTS</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 font-body text-sm uppercase tracking-[0.2em] text-parchmentDim md:flex">
          <Link href="/shop" className="transition hover:text-gold">Shop</Link>
          <Link href="/shop?category=oud-amber" className="transition hover:text-gold">Oud &amp; Amber</Link>
          <Link href="/shop?category=floral" className="transition hover:text-gold">Floral</Link>
          <Link href="/shop?category=fresh-citrus" className="transition hover:text-gold">Fresh</Link>
        </nav>

        <Link
          href="/cart"
          className="relative flex items-center gap-2 font-body text-sm uppercase tracking-[0.2em] text-parchment transition hover:text-gold"
        >
          Bag
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[11px] font-semibold text-ink">
            {itemCount}
          </span>
        </Link>
      </div>
    </header>
  );
}
