"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "./CartProvider";
import type { Product } from "@/lib/types";

export default function AddToCartForm({ product }: { product: Product }) {
  const { addItem } = useCart();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const soldOut = product.stock <= 0;

  const handleAdd = () => {
    addItem(
      {
        productId: product.id,
        name: product.name,
        slug: product.slug,
        price_cents: product.price_cents,
        image_url: product.image_url,
      },
      qty
    );
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <div className="mt-8 flex items-center gap-4">
      <div className="flex items-center border border-gold/30">
        <button
          type="button"
          aria-label="Decrease quantity"
          className="focus-ring px-4 py-3 text-gold transition hover:bg-gold/10"
          onClick={() => setQty((q) => Math.max(1, q - 1))}
        >
          −
        </button>
        <span className="w-8 text-center font-body text-sm text-parchment">{qty}</span>
        <button
          type="button"
          aria-label="Increase quantity"
          className="focus-ring px-4 py-3 text-gold transition hover:bg-gold/10"
          onClick={() => setQty((q) => q + 1)}
        >
          +
        </button>
      </div>

      <button
        type="button"
        disabled={soldOut}
        onClick={handleAdd}
        className="focus-ring flex-1 border border-gold bg-gold px-8 py-3 font-body text-xs uppercase tracking-widest2 text-ink transition hover:bg-goldLight disabled:cursor-not-allowed disabled:border-parchmentDim/30 disabled:bg-transparent disabled:text-parchmentDim/50"
      >
        {soldOut ? "Sold out" : justAdded ? "Added ✓" : "Add to bag"}
      </button>
    </div>
  );
}
