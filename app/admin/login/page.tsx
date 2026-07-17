"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });

    if (signInError) {
      setError(signInError.message);
      setLoading(false);
      return;
    }

    router.push("/admin");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-6">
      <div className="w-full max-w-sm">
        <p className="text-center font-body text-xs uppercase tracking-widest2 text-gold">
          Ardil&apos;s Scents
        </p>
        <h1 className="mt-2 text-center font-display text-3xl italic text-parchment">
          Store login
        </h1>

        <form onSubmit={handleSubmit} className="mt-10 space-y-5">
          <div>
            <label className="font-body text-xs uppercase tracking-widest text-parchmentDim">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="focus-ring mt-2 w-full border border-gold/30 bg-transparent px-4 py-3 font-body text-sm text-parchment"
            />
          </div>
          <div>
            <label className="font-body text-xs uppercase tracking-widest text-parchmentDim">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="focus-ring mt-2 w-full border border-gold/30 bg-transparent px-4 py-3 font-body text-sm text-parchment"
            />
          </div>

          {error && <p className="font-body text-sm text-rose">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="focus-ring w-full border border-gold bg-gold py-3 font-body text-xs uppercase tracking-widest2 text-ink transition hover:bg-goldLight disabled:opacity-60"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
