import Link from "next/link";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/format";

export default function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/product/${product.slug}`}
      className="group block"
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-ink2 bg-radial-fade">
        {product.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image_url}
            alt={product.name}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <svg viewBox="0 0 24 24" className="h-14 w-14 text-gold/40" fill="none" stroke="currentColor" strokeWidth="1">
              <path d="M9 2h6M10 2v3.2c0 .5-.2 1-.6 1.4L7 9.4A3 3 0 0 0 6 11.6V20a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-8.4a3 3 0 0 0-1-2.2l-2.4-2.8a2 2 0 0 1-.6-1.4V2" />
            </svg>
          </div>
        )}
        {product.stock <= 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-ink/80 px-3 py-1 font-body text-[10px] uppercase tracking-widest text-parchmentDim">
            Sold out
          </span>
        )}
      </div>
      <div className="mt-4 flex items-start justify-between gap-2">
        <div>
          <h3 className="font-display text-base text-parchment transition group-hover:text-gold">
            {product.name}
          </h3>
          <p className="mt-1 font-body text-xs uppercase tracking-[0.2em] text-parchmentDim">
            {product.size_ml} ml
          </p>
        </div>
        <p className="font-body text-sm text-gold">{formatPrice(product.price_cents)}</p>
      </div>
    </Link>
  );
}
