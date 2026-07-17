"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Category, Product } from "@/lib/types";

type Props = {
  categories: Category[];
  product?: Product;
};

export default function ProductForm({ categories, product }: Props) {
  const router = useRouter();
  const isEdit = Boolean(product);

  const [form, setForm] = useState({
    name: product?.name ?? "",
    slug: product?.slug ?? "",
    description: product?.description ?? "",
    notes_top: product?.notes_top ?? "",
    notes_heart: product?.notes_heart ?? "",
    notes_base: product?.notes_base ?? "",
    price: product ? (product.price_cents / 100).toString() : "",
    size_ml: product?.size_ml?.toString() ?? "50",
    stock: product?.stock?.toString() ?? "0",
    category_id: product?.category_id ?? categories[0]?.id ?? "",
    is_featured: product?.is_featured ?? false,
    is_active: product?.is_active ?? true,
  });
  const [imageUrl, setImageUrl] = useState(product?.image_url ?? "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

  const slugify = (s: string) =>
    s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

  const handleNameBlur = () => {
    if (!isEdit && !form.slug) {
      setForm((f) => ({ ...f, slug: slugify(f.name) }));
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Upload failed.");
      setImageUrl(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      name: form.name,
      slug: form.slug || slugify(form.name),
      description: form.description,
      notes_top: form.notes_top,
      notes_heart: form.notes_heart,
      notes_base: form.notes_base,
      price_cents: Math.round(parseFloat(form.price || "0") * 100),
      size_ml: parseInt(form.size_ml || "0", 10),
      stock: parseInt(form.stock || "0", 10),
      category_id: form.category_id || null,
      is_featured: form.is_featured,
      is_active: form.is_active,
      image_url: imageUrl || null,
    };

    try {
      const res = await fetch(
        isEdit ? `/api/admin/products/${product!.id}` : "/api/admin/products",
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not save product.");

      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save product.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!product) return;
    if (!confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    const res = await fetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/admin/products");
      router.refresh();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Name" name="name" value={form.name} onChange={handleChange} onBlur={handleNameBlur} required />
        <TextField label="Slug" name="slug" value={form.slug} onChange={handleChange} required />
      </div>

      <div>
        <label className="font-body text-xs uppercase tracking-widest text-parchmentDim">Description</label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          rows={3}
          className="focus-ring mt-2 w-full border border-gold/30 bg-transparent px-4 py-3 font-body text-sm text-parchment"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <TextField label="Top notes" name="notes_top" value={form.notes_top} onChange={handleChange} />
        <TextField label="Heart notes" name="notes_heart" value={form.notes_heart} onChange={handleChange} />
        <TextField label="Base notes" name="notes_base" value={form.notes_base} onChange={handleChange} />
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <TextField label="Price (USD)" name="price" value={form.price} onChange={handleChange} type="number" step="0.01" required />
        <TextField label="Size (ml)" name="size_ml" value={form.size_ml} onChange={handleChange} type="number" />
        <TextField label="Stock" name="stock" value={form.stock} onChange={handleChange} type="number" />
      </div>

      <div>
        <label className="font-body text-xs uppercase tracking-widest text-parchmentDim">Category</label>
        <select
          name="category_id"
          value={form.category_id}
          onChange={handleChange}
          className="focus-ring mt-2 w-full border border-gold/30 bg-ink px-4 py-3 font-body text-sm text-parchment"
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="font-body text-xs uppercase tracking-widest text-parchmentDim">Product image</label>
        <div className="mt-2 flex items-center gap-4">
          {imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageUrl} alt="" className="h-20 w-16 rounded-sm object-cover" />
          )}
          <input type="file" accept="image/*" onChange={handleImageUpload} className="font-body text-xs text-parchmentDim" />
          {uploading && <span className="font-body text-xs text-gold">Uploading…</span>}
        </div>
      </div>

      <div className="flex gap-8">
        <label className="flex items-center gap-2 font-body text-sm text-parchmentDim">
          <input type="checkbox" name="is_featured" checked={form.is_featured} onChange={handleChange} />
          Featured on homepage
        </label>
        <label className="flex items-center gap-2 font-body text-sm text-parchmentDim">
          <input type="checkbox" name="is_active" checked={form.is_active} onChange={handleChange} />
          Visible in shop
        </label>
      </div>

      {error && <p className="font-body text-sm text-rose">{error}</p>}

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={saving}
          className="focus-ring border border-gold bg-gold px-8 py-3 font-body text-xs uppercase tracking-widest2 text-ink transition hover:bg-goldLight disabled:opacity-60"
        >
          {saving ? "Saving…" : isEdit ? "Save changes" : "Create product"}
        </button>
        {isEdit && (
          <button
            type="button"
            onClick={handleDelete}
            className="focus-ring font-body text-xs uppercase tracking-widest text-rose"
          >
            Delete product
          </button>
        )}
      </div>
    </form>
  );
}

function TextField({
  label,
  name,
  value,
  onChange,
  onBlur,
  type = "text",
  step,
  required = false,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur?: () => void;
  type?: string;
  step?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="font-body text-xs uppercase tracking-widest text-parchmentDim">{label}</label>
      <input
        name={name}
        type={type}
        step={step}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        required={required}
        className="focus-ring mt-2 w-full border border-gold/30 bg-transparent px-4 py-3 font-body text-sm text-parchment"
      />
    </div>
  );
}
