# Ardil's Scents

A perfume storefront + admin panel, built with Next.js (App Router) and Supabase.

## What's included

**Storefront**
- Home page, shop listing with category filters, product detail pages
- Cart (persisted in the browser) and a guest checkout flow
- Order confirmation page

**Admin panel** (`/admin`)
- Email/password login (Supabase Auth)
- Dashboard with revenue, order, and product stats
- Products: create, edit, delete, image upload, feature/hide toggle
- Orders: view details, update status (pending → processing → shipped → delivered / cancelled)

## 1. Create a Supabase project

Go to [supabase.com](https://supabase.com), create a new project, and wait for it to finish provisioning.

## 2. Run the database schema

Open **SQL Editor** in your Supabase dashboard, paste the contents of `supabase/schema.sql`, and run it.
This creates all tables, row-level security policies, a public storage bucket for product images, and a few sample products so you can see the site working immediately.

## 3. Create your admin login

1. In Supabase, go to **Authentication → Users → Add user**, and create yourself an email + password.
2. Copy that user's UUID.
3. Back in the **SQL Editor**, run:
   ```sql
   insert into public.admins (user_id) values ('paste-the-uuid-here');
   ```
4. That email + password is now what you'll use to sign in at `/admin/login`.

You can add more admins later the same way.

## 4. Configure environment variables

Copy `.env.local.example` to `.env.local`:

```bash
cp .env.local.example .env.local
```

Fill in the three values from **Project Settings → API** in Supabase:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (keep this secret — it's server-only, used by the admin API routes to bypass RLS after verifying the caller is an admin)

## 5. Install and run

```bash
npm install
npm run dev
```

Visit:
- `http://localhost:3000` — the storefront
- `http://localhost:3000/admin/login` — the admin panel

## 6. Deploy

This deploys cleanly to [Vercel](https://vercel.com) (or any Next.js host). Add the same three environment variables in your hosting provider's project settings.

## Notes

- Checkout is a simple "order on file" flow (no payment gateway wired in) — you can add Stripe or another provider inside `app/api/checkout/route.ts` later.
- Product images upload to a public Supabase Storage bucket called `product-images`.
- Row Level Security is on for every table: shoppers can only read active products/categories and place orders; only rows in `public.admins` can manage products or view/update orders.
