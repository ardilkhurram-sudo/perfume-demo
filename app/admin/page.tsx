import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const supabase = createClient();

  const [{ count: productCount }, { count: pendingCount }, { data: recentOrders }, { data: allOrders }] =
    await Promise.all([
      supabase.from("products").select("*", { count: "exact", head: true }),
      supabase.from("orders").select("*", { count: "exact", head: true }).eq("status", "pending"),
      supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(5),
      supabase.from("orders").select("total_cents"),
    ]);

  const revenueCents = (allOrders ?? []).reduce((sum, o) => sum + o.total_cents, 0);

  return (
    <div>
      <h1 className="font-display text-3xl italic text-parchment">Dashboard</h1>

      <div className="mt-8 grid gap-6 sm:grid-cols-3">
        <StatCard label="Total products" value={String(productCount ?? 0)} />
        <StatCard label="Pending orders" value={String(pendingCount ?? 0)} />
        <StatCard label="Total revenue" value={formatPrice(revenueCents)} />
      </div>

      <div className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-body text-sm uppercase tracking-widest text-gold">Recent orders</h2>
          <Link href="/admin/orders" className="font-body text-xs uppercase tracking-widest text-parchmentDim hover:text-gold">
            View all →
          </Link>
        </div>

        <div className="border border-gold/20">
          {(recentOrders ?? []).length === 0 ? (
            <p className="p-6 font-body text-sm text-parchmentDim">No orders yet.</p>
          ) : (
            <table className="w-full text-left font-body text-sm">
              <thead>
                <tr className="border-b border-gold/20 text-xs uppercase tracking-widest text-parchmentDim">
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders!.map((o) => (
                  <tr key={o.id} className="border-b border-gold/10 last:border-0">
                    <td className="px-4 py-3">
                      <Link href={`/admin/orders/${o.id}`} className="text-gold hover:underline">
                        #{o.id.slice(0, 8)}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-parchmentDim">{o.customer_name}</td>
                    <td className="px-4 py-3 capitalize text-parchmentDim">{o.status}</td>
                    <td className="px-4 py-3 text-right text-parchment">{formatPrice(o.total_cents)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-gold/20 p-6">
      <p className="font-body text-xs uppercase tracking-widest text-parchmentDim">{label}</p>
      <p className="mt-2 font-display text-3xl italic text-gold">{value}</p>
    </div>
  );
}
