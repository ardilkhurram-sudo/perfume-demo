import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const body = await request.json();
  const { customer, lines } = body as {
    customer: {
      name: string;
      email: string;
      phone?: string;
      address: string;
      city: string;
      notes?: string;
    };
    lines: { productId: string; name: string; price_cents: number; quantity: number }[];
  };

  if (!customer?.name || !customer?.email || !customer?.address || !customer?.city) {
    return NextResponse.json({ error: "Missing required customer details." }, { status: 400 });
  }
  if (!lines || lines.length === 0) {
    return NextResponse.json({ error: "Your bag is empty." }, { status: 400 });
  }

  const supabase = createClient();

  const total_cents = lines.reduce((sum, l) => sum + l.price_cents * l.quantity, 0);

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      customer_name: customer.name,
      customer_email: customer.email,
      customer_phone: customer.phone ?? null,
      shipping_address: customer.address,
      shipping_city: customer.city,
      shipping_notes: customer.notes ?? null,
      total_cents,
    })
    .select()
    .single();

  if (orderError || !order) {
    return NextResponse.json(
      { error: orderError?.message ?? "Could not create order." },
      { status: 500 }
    );
  }

  const items = lines.map((l) => ({
    order_id: order.id,
    product_id: l.productId,
    product_name: l.name,
    unit_price_cents: l.price_cents,
    quantity: l.quantity,
  }));

  const { error: itemsError } = await supabase.from("order_items").insert(items);

  if (itemsError) {
    return NextResponse.json({ error: itemsError.message }, { status: 500 });
  }

  return NextResponse.json({ orderId: order.id });
}
