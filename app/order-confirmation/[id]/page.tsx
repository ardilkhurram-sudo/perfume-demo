import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { createAdminClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/format";
import { notFound } from "next/navigation";

// Order confirmation is read via the admin client because RLS only allows
// admins to SELECT orders (guests can only INSERT). This route intentionally
// exposes just the single order matching the id in the URL, nothing more.
export default async function OrderConfirmationPage({ params }: { params: { id: string } }) {
  const supabase = createAdminClient();

  const { data: order } = await supabase
    .from("orders")
    .select("*")
    .eq("id", params.id)
    .single();

  if (!order) notFound();

  const { data: items } = await supabase
    .from("order_items")
    .select("*")
    .eq("order_id", params.id);

  return (
    <>
      <Header />
      <main className="mx-auto max-w-2xl px-6 py-24 text-center">
        <p className="font-body text-xs uppercase tracking-widest2 text-gold">Order confirmed</p>
        <h1 className="mt-3 font-display text-4xl italic text-parchment">
          Thank you, {order.customer_name.split(" ")[0]}.
        </h1>
        <p className="mt-4 font-body text-sm text-parchmentDim">
          Your order <span className="text-gold">#{order.id.slice(0, 8)}</span> has been received.
          A confirmation has been sent to {order.customer_email}.
        </p>

        <div className="mt-10 border border-gold/20 p-6 text-left">
          {items?.map((item) => (
            <div key={item.id} className="flex justify-between py-2 font-body text-sm text-parchmentDim">
              <span>{item.product_name} × {item.quantity}</span>
              <span>{formatPrice(item.unit_price_cents * item.quantity)}</span>
            </div>
          ))}
          <div className="mt-4 flex justify-between border-t border-gold/20 pt-4">
            <span className="font-body text-sm uppercase tracking-widest text-parchmentDim">Total</span>
            <span className="font-display text-xl italic text-gold">{formatPrice(order.total_cents)}</span>
          </div>
        </div>

        <Link
          href="/shop"
          className="focus-ring mt-10 inline-block border border-gold px-8 py-3 font-body text-xs uppercase tracking-widest2 text-gold transition hover:bg-gold hover:text-ink"
        >
          Continue shopping
        </Link>
      </main>
      <Footer />
    </>
  );
}
