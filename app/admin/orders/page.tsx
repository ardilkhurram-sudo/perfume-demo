import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

const statusColors: Record<string, string> = {
  pending: "bg-gold/20 text-gold",
  processing: "bg-lavender/20 text-lavender",
  shipped: "bg-lavender/20 text-lavender",
  delivered: "bg-emerald-500/20 text-emerald-400",
  cancelled: "bg-rose/20 text-rose",
};

export default async function AdminOrdersPage() {
  const supabase = createClient();
  const { data: orders } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div>
      <h1 className="font-display text-3xl italic text-parchment">Orders</h1>

      <div className="mt-8 border border-gold/20">
        {(orders ?? []).length === 0 ? (
          <p className="p-6 font-body text-sm text-parchmentDim">No orders yet.</p>
        ) : (
          <table className="w-full text-left font-body text-sm">
            <thead>
              <tr className="border-b border-gold/20 text-xs uppercase tracking-widest text-parchmentDim">
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {orders!.map((o) => (
                <tr key={o.id} className="border-b border-gold/10 last:border-0">
                  <td className="px-4 py-3">
                    <Link href={`/admin/orders/${o.id}`} className="text-gold hover:underline">
                      #{o.id.slice(0, 8)}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-parchment">{o.customer_name}</td>
                  <td className="px-4 py-3 text-parchmentDim">
                    {new Date(o.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-1 text-[10px] uppercase tracking-widest ${statusColors[o.status]}`}>
                      {o.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-parchment">{formatPrice(o.total_cents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
