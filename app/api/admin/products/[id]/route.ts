import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/adminGuard";
import { createAdminClient } from "@/lib/supabase/server";

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const userId = await requireAdmin();
  if (!userId) return NextResponse.json({ error: "Not authorized." }, { status: 401 });

  const body = await request.json();
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("products")
    .update(body)
    .eq("id", params.id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ product: data });
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const userId = await requireAdmin();
  if (!userId) return NextResponse.json({ error: "Not authorized." }, { status: 401 });

  const admin = createAdminClient();
  const { error } = await admin.from("products").delete().eq("id", params.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
