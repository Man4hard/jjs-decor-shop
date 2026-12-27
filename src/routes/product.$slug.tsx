import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Minus, Plus } from "lucide-react";
import { productQuery } from "@/lib/queries";
import { useCart } from "@/lib/cart";
import { formatRs } from "@/lib/store-types";
import { useWhatsAppNumber } from "@/lib/whatsapp";

const strip = (h: string) => h.replace(/<[^>]+>/g, "").trim();

export const Route = createFileRoute("/product/$slug")({
  loader: async ({ context, params }) => {
    const p = await context.queryClient.ensureQueryData(productQuery(params.slug));
    if (!p) throw notFound();
    return p;
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Product — jjsconnect" }, { name: "robots", content: "noindex" }] };
    const desc = strip(loaderData.shortDescription).slice(0, 155) || `${loaderData.name} — ${formatRs(loaderData.price)}`;
    const img = loaderData.images[0]?.src;
    const abs = img?.startsWith("https://") ? img : undefined;
    return {
      meta: [
        { title: `${loaderData.name} — jjsconnect` },
        { name: "description", content: desc },
        { property: "og:title", content: loaderData.name },
        { property: "og:description", content: desc },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(abs ? [{ property: "og:image", content: abs }, { name: "twitter:image", content: abs }] : []),
      ],
    };
  },
  notFoundComponent: () => (
    <div className="py-24 text-center">
      <h1 className="text-4xl">Product nahi mila</h1>
      <Link to="/shop" search={{ category: undefined, q: undefined, sort: undefined }} className="mt-4 inline-block underline">Shop par wapas jayein</Link>
    </div>
  ),
  component: ProductPage,
});

function ProductPage() {
  const WHATSAPP_NUMBER = useWhatsAppNumber();
  const { slug } = Route.useParams();
  const { data: p } = useSuspenseQuery(productQuery(slug));
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [idx, setIdx] = useState(0);
  if (!p) return null;
  const img = p.images[idx] ?? p.images[0];
  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 md:grid-cols-2">
      <div>
        <div className="aspect-square overflow-hidden rounded-md bg-muted">{img && <img src={img.src} alt={img.alt} className="size-full object-cover" />}</div>
        {p.images.length > 1 && (
          <div className="mt-3 flex gap-2 overflow-x-auto">
            {p.images.map((im, i) => (
              <button key={im.src + i} onClick={() => setIdx(i)} className={`size-20 shrink-0 overflow-hidden rounded-md border-2 ${i === idx ? "border-gold" : "border-transparent"}`}>
                <img src={im.src} alt={im.alt} className="size-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
      <div>
        <p className="text-xs tracking-[0.3em] text-gold uppercase">{p.categories[0]?.name}</p>
        <h1 className="mt-2 text-4xl font-semibold md:text-5xl">{p.name}</h1>
        <div className="mt-4 flex items-baseline gap-3">
          <span className="text-2xl font-medium">{formatRs(p.price)}</span>
          {p.onSale && <span className="text-muted-foreground line-through">{formatRs(p.regularPrice)}</span>}
        </div>
        <p className={`mt-2 text-sm ${p.inStock ? "text-foreground/70" : "text-destructive"}`}>{p.inStock ? "Stock mein maujood" : "Filhaal stock khatam"}</p>
        <div className="prose mt-6 text-sm text-foreground/80" dangerouslySetInnerHTML={{ __html: p.shortDescription }} />
        <div className="mt-8 flex gap-3">
          <div className="flex items-center rounded-md border">
            <button aria-label="Kam" className="p-3" onClick={() => setQty((q) => Math.max(1, q - 1))}><Minus className="size-4" /></button>
            <span className="w-8 text-center">{qty}</span>
            <button aria-label="Zyada" className="p-3" onClick={() => setQty((q) => q + 1)}><Plus className="size-4" /></button>
          </div>
          <button disabled={!p.inStock} onClick={() => { add(p, qty); toast.success("Cart mein daal diya"); }} className="flex-1 rounded-md bg-primary py-3 text-sm font-medium text-primary-foreground disabled:opacity-40">Cart mein daalein</button>
        </div>
        <a href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Assalam o Alaikum, mujhe "${p.name}" ke baare mein maloomat chahiye.`)}`} target="_blank" rel="noreferrer" className="mt-3 block rounded-md border border-gold py-3 text-center text-sm">WhatsApp par poochein</a>
        {strip(p.description) && (
          <div className="mt-10 border-t pt-6">
            <h2 className="text-2xl font-semibold">Tafseel</h2>
            <div className="mt-3 space-y-3 text-sm text-foreground/80" dangerouslySetInnerHTML={{ __html: p.description }} />
          </div>
        )}
      </div>
    </div>
  );
}
