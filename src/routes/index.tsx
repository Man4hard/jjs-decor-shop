import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { BadgeCheck, Sparkles, Tag, Truck } from "lucide-react";
import { categoriesQuery, productsQuery } from "@/lib/queries";
import { ProductCard } from "@/components/site/ProductCard";

const featured = { featured: true, perPage: 8 } as const;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "jjsconnect — Home Decor & Lamps in Pakistan" },
      { name: "description", content: "Elegant lamps, vases, wall decor and cushions. Delivery across Pakistan with Cash on Delivery." },
      { property: "og:title", content: "jjsconnect — Home Decor & Lamps" },
      { property: "og:description", content: "Elegant lamps, vases and home decor. Delivery across Pakistan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(categoriesQuery()),
      context.queryClient.ensureQueryData(productsQuery(featured)),
    ]),
  component: Home,
});

const trust = [
  { icon: Truck, title: "Delivery across Pakistan" },
  { icon: BadgeCheck, title: "Quality you can trust" },
  { icon: Sparkles, title: "Fresh designs" },
  { icon: Tag, title: "Fair prices" },
];

function Home() {
  const { data: cats } = useSuspenseQuery(categoriesQuery());
  const { data: prods } = useSuspenseQuery(productsQuery(featured));
  return (
    <>
      <section className="relative isolate overflow-hidden">
        <img src="/images/living-room-lamp.jpg" fetchPriority="high" alt="A beautifully decorated living room with warm lighting" className="absolute inset-0 -z-10 size-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/85 via-ink/50 to-transparent" />
        <div className="mx-auto flex min-h-[78vh] max-w-7xl flex-col justify-center px-4 py-20 text-ink-foreground">
          <p className="text-xs tracking-[0.35em] text-gold uppercase">Home Decor & Lamps</p>
          <h1 className="mt-4 max-w-2xl text-5xl leading-[1.05] font-semibold md:text-7xl">Bring <em className="text-gold">warm light</em> and timeless style to your home</h1>
          <p className="mt-5 max-w-lg text-ink-foreground/80">Handpicked lamps, vases and decor — each piece chosen to make your home more beautiful.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/shop" search={{ category: undefined, q: undefined, sort: undefined }} className="rounded-md bg-gold px-6 py-3 text-sm font-medium text-gold-foreground">Shop products</Link>
            <Link to="/contact" className="rounded-md border border-ink-foreground/50 px-6 py-3 text-sm">Get free styling advice</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-14">
        <div className="text-center">
          <p className="text-xs tracking-[0.3em] text-gold uppercase">Categories</p>
          <h2 className="mt-2 text-4xl font-semibold">Shop by category</h2>
        </div>
        <div className="mt-8 flex snap-x gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-4 md:overflow-visible">
          {cats.categories.map((c) => (
            <Link key={c.id} to="/shop" search={{ category: c.slug, q: undefined, sort: undefined }} className="group relative block aspect-[3/4] w-[44%] shrink-0 snap-start overflow-hidden rounded-md bg-muted md:w-auto">
              {c.image && <img src={c.image} alt={c.name} loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />}
              <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-ink-foreground">
                <h3 className="text-2xl font-semibold">{c.name}</h3>
                <p className="text-xs text-ink-foreground/70">{c.count} products</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-14 grid max-w-7xl grid-cols-2 gap-6 border-y px-4 py-8 md:grid-cols-4">
        {trust.map((t) => (
          <div key={t.title} className="flex items-center gap-3">
            <t.icon className="size-7 shrink-0 text-gold" />
            <span className="text-sm">{t.title}</span>
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.3em] text-gold uppercase">Bestsellers</p>
            <h2 className="mt-2 text-4xl font-semibold">Customer favourites</h2>
          </div>
          <Link to="/shop" search={{ category: undefined, q: undefined, sort: undefined }} className="text-sm underline underline-offset-4">View all</Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
          {prods.products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      <section className="mx-auto mt-20 max-w-5xl px-4 text-center">
        <div className="gold-rule mx-auto w-40" />
        <h2 className="mt-8 text-4xl font-semibold">What our customers say</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            ["Ayesha, Lahore", "The lamp was excellent quality, and the packaging was secure."],
            ["Bilal, Karachi", "Delivery arrived on time, and it completely transformed my home."],
            ["Sana, Islamabad", "The vases looked exactly like the photos. I will definitely order again."],
          ].map(([n, q]) => (
            <figure key={n} className="rounded-md border bg-card p-6 text-left">
              <p className="text-gold">★★★★★</p>
              <blockquote className="mt-3 text-sm text-foreground/80">“{q}”</blockquote>
              <figcaption className="mt-4 font-display text-lg">{n}</figcaption>
            </figure>
          ))}
        </div>
      </section>
    </>
  );
}
