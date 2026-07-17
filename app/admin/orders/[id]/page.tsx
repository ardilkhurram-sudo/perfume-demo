import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/format";
import OrderStatusSelect from "@/components/OrderStatusSelect";
import type { Order, OrderItem } from "@/lib/types";

export default async function AdminOrderDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient();

  const [{ data: order }, { data: items }] = await Promise.all([
    supabase.from("orders").select("*").eq("id", params.id).single(),
    supabase.from("order_items").select("*").eq("order_id", params.id),
  ]);

  if (!order) notFound();

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl italic text-parchment">
          Order #{order.id.slice(0, 8)}
        </h1>
        <OrderStatusSelect orderId={order.id} status={(order as Order).status} />
      </div>
      <p className="mt-2 font-body text-sm text-parchmentDim">
        Placed {new Date(order.created_at).toLocaleString()}
      </p>

      <div className="mt-10 grid gap-8 sm:grid-cols-2">
        <div className="border border-gold/20 p-6">
          <p className="font-body text-xs uppercase tracking-widest text-gold">Customer</p>
          <p className="mt-3 font-body text-sm text-parchment">{order.customer_name}</p>
          <p className="font-body text-sm text-parchmentDim">{order.customer_email}</p>
          {order.customer_phone && <p className="font-body text-sm text-parchmentDim">{order.customer_phone}</p>}
        </div>
        <div className="border border-gold/20 p-6">
          <p className="font-body text-xs uppercase tracking-widest text-gold">Shipping</p>
          <p className="mt-3 font-body text-sm text-parchment">{order.shipping_address}</p>
          <p className="font-body text-sm text-parchmentDim">{order.shipping_city}</p>
          {order.shipping_notes && (
            <p className="mt-2 font-body text-xs text-parchmentDim">Note: {order.shipping_notes}</p>
          )}
        </div>
      </div>

      <div className="mt-8 border border-gold/20">
        <table className="w-full text-left font-body text-sm">
          <thead>
            <tr className="border-b border-gold/20 text-xs uppercase tracking-widest text-parchmentDim">
              <th className="px-4 py-3">Item</th>
              <th className="px-4 py-3">Qty</th>
              <th className="px-4 py-3 text-right">Price</th>
              <th className="px-4 py-3 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {(items as OrderItem[] | null)?.map((item) => (
              <tr key={item.id} className="border-b border-gold/10 last:border-0">
                <td className="px-4 py-3 text-parchment">{item.product_name}</td>
                <td className="px-4 py-3 text-parchmentDim">{item.quantity}</td>
                <td className="px-4 py-3 text-right text-parchmentDim">{formatPrice(item.unit_price_cents)}</td>
                <td className="px-4 py-3 text-right text-parchment">
                  {formatPrice(item.unit_price_cents * item.quantity)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="flex justify-between border-t border-gold/20 px-4 py-4">
          <span className="font-body text-sm uppercase tracking-widest text-parchmentDim">Total</span>
          <span className="font-display text-xl italic text-gold">{formatPrice(order.total_cents)}</span>
        </div>
      </div>
    </div>
  );
}
