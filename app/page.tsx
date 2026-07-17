import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/lib/types";

export const revalidate = 60;

async function getFeatured(): Promise<Product[]> {
  const supabase = createClient();
  const { data } = await supabase
    .from("products")
    .select("*")
    .eq("is_active", true)
    .eq("is_featured", true)
    .order("created_at", { ascending: false })
    .limit(3);
  return (data as Product[]) ?? [];
}

export default async function HomePage() {
  const featured = await getFeatured();

  return (
    <>
      <Header />
      <main>
        {/* Hero */}
        <section className="relative overflow-hidden bg-radial-fade">
          <div className="mx-auto flex max-w-6xl flex-col items-start px-6 py-28 md:py-36">
            <p className="font-body text-xs uppercase tracking-widest2 text-gold">
              Small-batch fragrance house
            </p>
            <h1 className="mt-6 max-w-2xl font-display text-5xl italic leading-[1.1] text-parchment md:text-7xl">
              Every scent tells the story of a single evening.
            </h1>
            <p className="mt-6 max-w-md font-body text-base leading-relaxed text-parchmentDim">
              Ardil&apos;s Scents composes each fragrance in small batches from
              rare absolutes and naturals — poured, numbered, and never rushed.
            </p>
            <Link
              href="/shop"
              className="focus-ring mt-10 inline-flex items-center gap-3 border border-gold px-8 py-4 font-body text-xs uppercase tracking-widest2 text-gold transition hover:bg-gold hover:text-ink"
            >
              Discover the collection
            </Link>
          </div>
          <div
            aria-hidden
            className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-gold/10 blur-3xl md:h-96 md:w-96"
          />
        </section>

        {/* Featured */}
        {featured.length > 0 && (
          <section className="mx-auto max-w-6xl px-6 py-20">
            <div className="mb-10 flex items-end justify-between">
              <div>
                <p className="font-body text-xs uppercase tracking-widest2 text-gold">Signature pours</p>
                <h2 className="mt-2 font-display text-3xl italic text-parchment">Featured fragrances</h2>
              </div>
              <Link href="/shop" className="hidden font-body text-xs uppercase tracking-widest text-parchmentDim hover:text-gold md:block">
                View all →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-8 md:grid-cols-3">
              {featured.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        {/* Note pyramid strip — the signature element */}
        <section className="border-y border-gold/20 bg-ink2">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 py-16 md:grid-cols-3">
            {[
              { label: "Top", desc: "The first impression — bright, volatile, gone within minutes." },
              { label: "Heart", desc: "The soul of the fragrance, emerging as the top notes fade." },
              { label: "Base", desc: "What lingers on skin and fabric hours after application." },
            ].map((n) => (
              <div key={n.label} className="text-center md:text-left">
                <p className="font-display text-4xl italic text-gold">{n.label}</p>
                <p className="mt-3 font-body text-sm leading-relaxed text-parchmentDim">{n.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
