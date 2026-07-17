"use client";

import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useCart } from "@/components/CartProvider";
import { formatPrice } from "@/lib/format";

export default function CartPage() {
  const { lines, updateQuantity, removeItem, subtotalCents } = useCart();

  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl px-6 py-16">
        <h1 className="font-display text-4xl italic text-parchment">Your bag</h1>

        {lines.length === 0 ? (
          <div className="mt-14 text-center">
            <p className="font-body text-sm text-parchmentDim">Your bag is empty.</p>
            <Link
              href="/shop"
              className="focus-ring mt-6 inline-block border border-gold px-8 py-3 font-body text-xs uppercase tracking-widest2 text-gold transition hover:bg-gold hover:text-ink"
            >
              Browse fragrances
            </Link>
          </div>
        ) : (
          <div className="mt-10">
            <div className="divide-y divide-gold/10 border-y border-gold/10">
              {lines.map((line) => (
                <div key={line.productId} className="flex items-center gap-6 py-6">
                  <div className="h-24 w-20 shrink-0 overflow-hidden rounded-sm bg-ink2">
                    {line.image_url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={line.image_url} alt={line.name} className="h-full w-full object-cover" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-display text-lg text-parchment">{line.name}</p>
                    <p className="mt-1 font-body text-sm text-gold">{formatPrice(line.price_cents)}</p>
                    <button
                      onClick={() => removeItem(line.productId)}
                      className="focus-ring mt-2 font-body text-xs uppercase tracking-widest text-parchmentDim/60 hover:text-rose"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="flex items-center border border-gold/30">
                    <button
                      className="focus-ring px-3 py-2 text-gold hover:bg-gold/10"
                      onClick={() => updateQuantity(line.productId, line.quantity - 1)}
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span className="w-8 text-center font-body text-sm">{line.quantity}</span>
                    <button
                      className="focus-ring px-3 py-2 text-gold hover:bg-gold/10"
                      onClick={() => updateQuantity(line.productId, line.quantity + 1)}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                  <p className="w-24 text-right font-body text-sm text-parchment">
                    {formatPrice(line.price_cents * line.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex items-center justify-between">
              <span className="font-body text-sm uppercase tracking-widest text-parchmentDim">Subtotal</span>
              <span className="font-display text-2xl italic text-gold">{formatPrice(subtotalCents)}</span>
            </div>

            <Link
              href="/checkout"
              className="focus-ring mt-8 block w-full border border-gold bg-gold py-4 text-center font-body text-xs uppercase tracking-widest2 text-ink transition hover:bg-goldLight"
            >
              Proceed to checkout
            </Link>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
