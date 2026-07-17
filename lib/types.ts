export type Category = {
  id: string;
  name: string;
  slug: string;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  notes_top: string | null;
  notes_heart: string | null;
  notes_base: string | null;
  price_cents: number;
  compare_at_price_cents: number | null;
  size_ml: number;
  stock: number;
  category_id: string | null;
  image_url: string | null;
  images: string[] | null;
  is_featured: boolean;
  is_active: boolean;
  created_at: string;
  categories?: Category | null;
};

export type OrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type Order = {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  shipping_address: string;
  shipping_city: string;
  shipping_notes: string | null;
  status: OrderStatus;
  total_cents: number;
  created_at: string;
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  unit_price_cents: number;
  quantity: number;
};

export type CartLine = {
  productId: string;
  name: string;
  slug: string;
  price_cents: number;
  image_url: string | null;
  quantity: number;
};
