import { createClient } from "@/lib/supabase/server";
import ProductForm from "@/components/ProductForm";
import type { Category } from "@/lib/types";

export default async function NewProductPage() {
  const supabase = createClient();
  const { data: categories } = await supabase.from("categories").select("*").order("name");

  return (
    <div>
      <h1 className="font-display text-3xl italic text-parchment">New product</h1>
      <div className="mt-8">
        <ProductForm categories={(categories as Category[]) ?? []} />
      </div>
    </div>
  );
}
