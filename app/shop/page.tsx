import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { createClient } from "@/lib/supabase/server";
import type { Category, Product } from "@/lib/types";

export const revalidate = 60;

async function getData(categorySlug?: string) {
  const supabase = createClient();

  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .order("name");

  let query = supabase
    .from("products")
    .select("*, categories(id, name, slug)")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (categorySlug) {
    const cat = (categories as Category[] | null)?.find((c) => c.slug === categorySlug);
    if (cat) query = query.eq("category_id", cat.id);
  }

  const { data: products } = await query;

  return {
    categories: (categories as Category[]) ?? [],
    products: (products as Product[]) ?? [],
  };
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: { category?: string };
}) {
  const { categories, products } = await getData(searchParams.category);

  return (
    <>
      <Header />
      <main className="mx-auto max-w-6xl px-6 py-16">
        <div className="mb-12">
          <p className="font-body text-xs uppercase tracking-widest2 text-gold">The collection</p>
          <h1 className="mt-2 font-display text-4xl italic text-parchment">All fragrances</h1>
        </div>

        <div className="mb-10 flex flex-wrap gap-3">
          <a
            href="/shop"
            className={`focus-ring rounded-full border px-4 py-2 font-body text-xs uppercase tracking-widest transition ${
              !searchParams.category
                ? "border-gold bg-gold text-ink"
                : "border-gold/30 text-parchmentDim hover:border-gold hover:text-gold"
            }`}
          >
            All
          </a>
          {categories.map((c) => (
            <a
              key={c.id}
              href={`/shop?category=${c.slug}`}
              className={`focus-ring rounded-full border px-4 py-2 font-body text-xs uppercase tracking-widest transition ${
                searchParams.category === c.slug
                  ? "border-gold bg-gold text-ink"
                  : "border-gold/30 text-parchmentDim hover:border-gold hover:text-gold"
              }`}
            >
              {c.name}
            </a>
          ))}
        </div>

        {products.length === 0 ? (
          <p className="py-20 text-center font-body text-sm text-parchmentDim">
            No fragrances here yet — check back soon.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-8 md:grid-cols-3">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
