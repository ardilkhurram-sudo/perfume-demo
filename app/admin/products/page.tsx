import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const supabase = createClient();
  const { data: products } = await supabase
    .from("products")
    .select("*, categories(name)")
    .order("created_at", { ascending: false });

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl italic text-parchment">Products</h1>
        <Link
          href="/admin/products/new"
          className="focus-ring border border-gold bg-gold px-5 py-2 font-body text-xs uppercase tracking-widest text-ink transition hover:bg-goldLight"
        >
          + New product
        </Link>
      </div>

      <div className="mt-8 border border-gold/20">
        {(products ?? []).length === 0 ? (
          <p className="p-6 font-body text-sm text-parchmentDim">No products yet.</p>
        ) : (
          <table className="w-full text-left font-body text-sm">
            <thead>
              <tr className="border-b border-gold/20 text-xs uppercase tracking-widest text-parchmentDim">
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {products!.map((p: any) => (
                <tr key={p.id} className="border-b border-gold/10 last:border-0">
                  <td className="px-4 py-3 text-parchment">{p.name}</td>
                  <td className="px-4 py-3 text-parchmentDim">{p.categories?.name ?? "—"}</td>
                  <td className="px-4 py-3 text-parchmentDim">{formatPrice(p.price_cents)}</td>
                  <td className="px-4 py-3 text-parchmentDim">{p.stock}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-1 text-[10px] uppercase tracking-widest ${
                        p.is_active ? "bg-gold/20 text-gold" : "bg-rose/20 text-rose"
                      }`}
                    >
                      {p.is_active ? "Active" : "Hidden"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/admin/products/${p.id}`} className="text-gold hover:underline">
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
