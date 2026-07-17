import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "@/components/SignOutButton";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Login page renders without the shell/guard
  if (!user) {
    return <>{children}</>;
  }

  const { data: adminRow } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!adminRow) {
    // Signed in, but not an admin — sign them out of the admin area.
    redirect("/admin/login");
  }

  return (
    <div className="flex min-h-screen bg-ink text-parchment">
      <aside className="hidden w-60 shrink-0 border-r border-gold/20 p-6 md:block">
        <p className="font-display text-lg italic text-gold">Ardil&apos;s</p>
        <p className="font-body text-xs uppercase tracking-widest text-parchmentDim">Admin panel</p>

        <nav className="mt-10 space-y-1 font-body text-sm">
          <AdminLink href="/admin">Dashboard</AdminLink>
          <AdminLink href="/admin/products">Products</AdminLink>
          <AdminLink href="/admin/orders">Orders</AdminLink>
        </nav>

        <div className="mt-10 border-t border-gold/20 pt-6">
          <Link href="/" className="block font-body text-xs uppercase tracking-widest text-parchmentDim hover:text-gold">
            ← View store
          </Link>
          <div className="mt-4">
            <SignOutButton />
          </div>
        </div>
      </aside>

      <main className="flex-1 p-6 md:p-10">{children}</main>
    </div>
  );
}

function AdminLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="block rounded-sm px-3 py-2 text-parchmentDim transition hover:bg-ink2 hover:text-gold"
    >
      {children}
    </Link>
  );
}
