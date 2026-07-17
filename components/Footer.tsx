export default function Footer() {
  return (
    <footer className="border-t border-gold/20 bg-ink">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <p className="font-display text-lg tracking-widest2 text-parchment">
              ARDIL&apos;S <span className="text-gold">SCENTS</span>
            </p>
            <p className="mt-3 max-w-xs font-body text-sm leading-relaxed text-parchmentDim">
              Small-batch fragrance, composed note by note. Poured, not mass produced.
            </p>
          </div>
          <div>
            <p className="font-body text-xs uppercase tracking-[0.3em] text-gold">Explore</p>
            <ul className="mt-4 space-y-2 font-body text-sm text-parchmentDim">
              <li><a href="/shop" className="hover:text-gold">All fragrances</a></li>
              <li><a href="/shop?category=oud-amber" className="hover:text-gold">Oud &amp; Amber</a></li>
              <li><a href="/shop?category=floral" className="hover:text-gold">Floral</a></li>
            </ul>
          </div>
          <div>
            <p className="font-body text-xs uppercase tracking-[0.3em] text-gold">Care</p>
            <ul className="mt-4 space-y-2 font-body text-sm text-parchmentDim">
              <li><a href="/cart" className="hover:text-gold">Your bag</a></li>
              <li><a href="/admin/login" className="hover:text-gold">Store login</a></li>
            </ul>
          </div>
        </div>
        <p className="mt-12 font-body text-xs tracking-widest text-parchmentDim/60">
          © {new Date().getFullYear()} Ardil&apos;s Scents. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
