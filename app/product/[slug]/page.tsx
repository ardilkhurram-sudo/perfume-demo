import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AddToCartForm from "@/components/AddToCartForm";
import { createClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";

export const revalidate = 60;

async function getProduct(slug: string): Promise<Product | null> {
  const supabase = createClient();
  const { data } = await supabase
    .from("products")
    .select("*, categories(id, name, slug)")
    .eq("slug", slug)
    .eq("is_active", true)
    .single();
  return (data as Product) ?? null;
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const product = await getProduct(params.slug);
  if (!product) notFound();

  const notes = [
    { label: "Top", value: product.notes_top },
    { label: "Heart", value: product.notes_heart },
    { label: "Base", value: product.notes_base },
  ].filter((n) => n.value);

  return (
    <>
      <Header />
      <main className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-14 md:grid-cols-2">
          <div className="aspect-[4/5] overflow-hidden rounded-sm bg-ink2 bg-radial-fade">
            {product.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={product.image_url} alt={product.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <svg viewBox="0 0 24 24" className="h-20 w-20 text-gold/40" fill="none" stroke="currentColor" strokeWidth="1">
                  <path d="M9 2h6M10 2v3.2c0 .5-.2 1-.6 1.4L7 9.4A3 3 0 0 0 6 11.6V20a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-8.4a3 3 0 0 0-1-2.2l-2.4-2.8a2 2 0 0 1-.6-1.4V2" />
                </svg>
              </div>
            )}
          </div>

          <div>
            {product.categories && (
              <p className="font-body text-xs uppercase tracking-widest2 text-gold">
                {product.categories.name}
              </p>
            )}
            <h1 className="mt-3 font-display text-4xl italic text-parchment">{product.name}</h1>
            <p className="mt-4 font-body text-lg text-gold">
              {formatPrice(product.price_cents)}
              <span className="ml-2 text-sm text-parchmentDim">· {product.size_ml} ml</span>
            </p>
            <p className="mt-6 font-body text-sm leading-relaxed text-parchmentDim">
              {product.description}
            </p>

            {notes.length > 0 && (
              <div className="mt-10 space-y-4 border-t border-gold/20 pt-8">
                {notes.map((n) => (
                  <div key={n.label} className="flex gap-6">
                    <span className="w-16 shrink-0 font-body text-xs uppercase tracking-widest text-gold">
                      {n.label}
                    </span>
                    <span className="font-body text-sm text-parchmentDim">{n.value}</span>
                  </div>
                ))}
              </div>
            )}

            <AddToCartForm product={product} />
            <p className="mt-4 font-body text-xs text-parchmentDim">
              {product.stock > 0 ? `${product.stock} in stock` : "Currently unavailable"}
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
