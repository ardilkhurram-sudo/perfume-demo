import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/adminGuard";
import { createAdminClient } from "@/lib/supabase/server";

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const userId = await requireAdmin();
  if (!userId) return NextResponse.json({ error: "Not authorized." }, { status: 401 });

  const { status } = await request.json();
  const validStatuses = ["pending", "processing", "shipped", "delivered", "cancelled"];
  if (!validStatuses.includes(status)) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("orders")
    .update({ status })
    .eq("id", params.id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ order: data });
}
