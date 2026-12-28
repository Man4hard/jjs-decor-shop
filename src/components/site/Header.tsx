import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/lib/cart";
import { categoriesQuery } from "@/lib/queries";

const nav = [
  { to: "/", label: "Home" },
  { to: "/shop", label: "Shop" },
  { to: "/services", label: "Services" },
  { to: "/about", label: "About Us" },
  { to: "/contact", label: "Contact Us" },
] as const;

export function Header() {
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const navigate = useNavigate();
  const { data } = useQuery(categoriesQuery());

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false); setOpen(false);
    navigate({ to: "/shop", search: { q: q || undefined, category: undefined, sort: undefined } });
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
        <div className="bg-ink py-1.5 text-center text-[10px] tracking-[0.12em] md:text-xs md:tracking-[0.2em] text-ink-foreground uppercase">
          Delivery all over Pakistan · Cash on Delivery
        </div>
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:h-20">
          <button className="md:hidden" aria-label="Open menu" onClick={() => setOpen(true)}><Menu className="size-6" /></button>
          <Link to="/" className="flex items-center gap-2.5">
            <img src={"/images/jjs-decor-logo.jpg"} alt="JJS Decor logo" className="size-11 rounded-full object-cover md:size-14" />
            <span className="leading-none">
              <span className="block font-display text-2xl font-semibold tracking-wide md:text-3xl">jjsconnect</span>
              <span className="block text-[10px] tracking-[0.35em] text-gold uppercase">Home Decore</span>
            </span>
          </Link>
          <nav className="hidden items-center gap-7 md:flex">
            {nav.map((n) => (
              <Link key={n.to} to={n.to} className="text-sm tracking-wide text-foreground/80 transition-colors hover:text-gold" activeProps={{ className: "text-gold" }} activeOptions={{ exact: true }}>
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-4">
            <button aria-label="Search" onClick={() => setSearchOpen((s) => !s)}><Search className="size-5" /></button>
            <Link to="/cart" aria-label="Cart" className="relative">
              <ShoppingBag className="size-5" />
              {count > 0 && <span className="absolute -top-2 -right-2 grid size-5 place-items-center rounded-full bg-gold text-[10px] font-semibold text-gold-foreground">{count}</span>}
            </Link>
          </div>
        </div>
        {searchOpen && (
          <form onSubmit={submit} className="mx-auto flex max-w-7xl gap-2 px-4 pb-3">
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" className="h-11 flex-1 rounded-md border bg-card px-3 text-sm outline-none focus:ring-2 focus:ring-ring" />
            <button className="rounded-md bg-primary px-4 text-sm text-primary-foreground">Search</button>
          </form>
        )}
      </header>
      {open && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-background md:hidden">
          <div className="flex h-16 items-center justify-between border-b px-4">
            <span className="font-display text-2xl">jjsconnect</span>
            <button aria-label="Close menu" onClick={() => setOpen(false)}><X className="size-6" /></button>
          </div>
          <div className="space-y-1 p-4">
            {nav.map((n) => (
              <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="block border-b py-3 font-display text-2xl">{n.label}</Link>
            ))}
            <p className="pt-5 text-xs tracking-[0.25em] text-muted-foreground uppercase">Categories</p>
            {data?.categories.map((c) => (
              <Link key={c.id} to="/shop" search={{ category: c.slug, q: undefined, sort: undefined }} onClick={() => setOpen(false)} className="block py-2 text-foreground/80">{c.name}</Link>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
