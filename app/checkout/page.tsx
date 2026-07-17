"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useCart } from "@/components/CartProvider";
import { formatPrice } from "@/lib/format";

export default function CheckoutPage() {
  const { lines, subtotalCents, clear } = useCart();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    notes: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: form,
          lines: lines.map((l) => ({
            productId: l.productId,
            name: l.name,
            price_cents: l.price_cents,
            quantity: l.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");

      clear();
      router.push(`/order-confirmation/${data.orderId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  if (lines.length === 0) {
    return (
      <>
        <Header />
        <main className="mx-auto max-w-2xl px-6 py-24 text-center">
          <p className="font-body text-sm text-parchmentDim">Your bag is empty.</p>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl px-6 py-16">
        <h1 className="font-display text-4xl italic text-parchment">Checkout</h1>

        <div className="mt-12 grid gap-14 md:grid-cols-[1.3fr,1fr]">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Full name" name="name" value={form.name} onChange={handleChange} required />
              <Field label="Email" name="email" type="email" value={form.email} onChange={handleChange} required />
            </div>
            <Field label="Phone (optional)" name="phone" value={form.phone} onChange={handleChange} />
            <Field label="Delivery address" name="address" value={form.address} onChange={handleChange} required />
            <Field label="City" name="city" value={form.city} onChange={handleChange} required />
            <div>
              <label className="font-body text-xs uppercase tracking-widest text-parchmentDim">
                Order notes (optional)
              </label>
              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                rows={3}
                className="focus-ring mt-2 w-full border border-gold/30 bg-transparent px-4 py-3 font-body text-sm text-parchment placeholder:text-parchmentDim/40"
              />
            </div>

            {error && <p className="font-body text-sm text-rose">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="focus-ring mt-4 w-full border border-gold bg-gold py-4 font-body text-xs uppercase tracking-widest2 text-ink transition hover:bg-goldLight disabled:opacity-60"
            >
              {submitting ? "Placing order…" : "Place order"}
            </button>
            <p className="font-body text-xs text-parchmentDim/60">
              Payment on delivery / bank transfer details will be confirmed by email.
            </p>
          </form>

          <div className="h-fit border border-gold/20 p-6">
            <p className="font-body text-xs uppercase tracking-widest text-gold">Order summary</p>
            <div className="mt-4 space-y-3">
              {lines.map((l) => (
                <div key={l.productId} className="flex justify-between font-body text-sm text-parchmentDim">
                  <span>{l.name} × {l.quantity}</span>
                  <span>{formatPrice(l.price_cents * l.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="mt-6 flex justify-between border-t border-gold/20 pt-4">
              <span className="font-body text-sm uppercase tracking-widest text-parchmentDim">Total</span>
              <span className="font-display text-xl italic text-gold">{formatPrice(subtotalCents)}</span>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

function Field({
  label,
  name,
  value,
  onChange,
  type = "text",
  required = false,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="font-body text-xs uppercase tracking-widest text-parchmentDim">{label}</label>
      <input
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        className="focus-ring mt-2 w-full border border-gold/30 bg-transparent px-4 py-3 font-body text-sm text-parchment placeholder:text-parchmentDim/40"
      />
    </div>
  );
}
