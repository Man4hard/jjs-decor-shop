import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { useCart } from "@/lib/cart";
import { placeOrder } from "@/lib/store.functions";
import { formatRs } from "@/lib/store-types";
import { useWhatsAppNumber } from "@/lib/whatsapp";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Cart aur Checkout — jjsconnect" },
      { name: "description", content: "Apna cart dekhein aur Cash on Delivery ke saath order karein." },
      { property: "og:title", content: "Cart — jjsconnect" },
      { property: "og:description", content: "Apna order mukammal karein." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const WHATSAPP_NUMBER = useWhatsAppNumber();
  const cart = useCart();
  const order = useServerFn(placeOrder);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ number: string; total: number; message: string } | null>(null);

  if (done) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <h1 className="text-5xl font-semibold">Shukriya!</h1>
        <p className="mt-4 text-foreground/80">Aap ka order #{done.number} tayyar hai. Kul raqam {formatRs(done.total)} — delivery par ada karein.</p>
        <p className="mt-2 font-medium">Order pakka karne ke liye neeche button daba kar WhatsApp par bhej dein.</p>
        <a href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(done.message)}`} target="_blank" rel="noreferrer" className="mt-6 block rounded-md bg-gold px-6 py-3 text-sm font-medium text-gold-foreground">WhatsApp par order bhejein</a>
        <Link to="/shop" search={{ category: undefined, q: undefined, sort: undefined }} className="mt-4 inline-block text-sm underline underline-offset-4">Mazeed shopping</Link>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="py-24 text-center">
        <h1 className="text-4xl font-semibold">Aap ka cart khali hai</h1>
        <Link to="/shop" search={{ category: undefined, q: undefined, sort: undefined }} className="mt-6 inline-block rounded-md bg-primary px-6 py-3 text-sm text-primary-foreground">Shopping shuru karein</Link>
      </div>
    );
  }

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const g = (k: string) => String(f.get(k) ?? "");
    setBusy(true); setError(null);
    try {
      const res = await order({ data: {
        name: g("name"), phone: g("phone"), email: g("email"), address: g("address"), city: g("city"), notes: g("notes"),
        items: cart.items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      } });
      cart.clear();
      setDone(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Order nahi lag saka, dobara koshish karein.");
    } finally { setBusy(false); }
  };

  const field = "h-11 w-full rounded-md border bg-card px-3 text-sm outline-none focus:ring-2 focus:ring-ring";
  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 lg:grid-cols-[1fr_420px]">
      <div>
        <h1 className="text-5xl font-semibold">Aap ka cart</h1>
        <ul className="mt-6 divide-y border-y">
          {cart.items.map((i) => (
            <li key={i.productId} className="flex gap-4 py-4">
              <img src={i.image} alt={i.name} className="size-20 rounded-md object-cover" />
              <div className="flex-1">
                <Link to="/product/$slug" params={{ slug: i.slug }} className="font-display text-lg font-semibold">{i.name}</Link>
                <p className="text-sm text-muted-foreground">{formatRs(i.price)}</p>
                <div className="mt-2 flex items-center gap-3">
                  <input type="number" min={1} value={i.quantity} onChange={(e) => cart.setQty(i.productId, Number(e.target.value))} aria-label="Tadaad" className="h-9 w-16 rounded-md border bg-card px-2 text-sm" />
                  <button aria-label="Hatayein" onClick={() => cart.remove(i.productId)}><Trash2 className="size-4 text-muted-foreground" /></button>
                </div>
              </div>
              <span className="font-medium">{formatRs(i.price * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-right text-lg">Kul: <strong>{formatRs(cart.total)}</strong></p>
      </div>
      <form onSubmit={submit} className="h-fit space-y-3 rounded-md border bg-card p-6">
        <h2 className="text-3xl font-semibold">Checkout</h2>
        <p className="text-sm text-muted-foreground">Cash on Delivery — raqam delivery par ada karein.</p>
        <input name="name" required placeholder="Poora naam" className={field} />
        <input name="phone" required type="tel" placeholder="Phone number" className={field} />
        <input name="email" type="email" placeholder="Email (ikhtiyari)" className={field} />
        <input name="address" required placeholder="Ghar ka address" className={field} />
        <input name="city" required placeholder="Shehar" className={field} />
        <textarea name="notes" placeholder="Koi khaas hidayat (ikhtiyari)" className={`${field} h-20 py-2`} />
        {error && <p className="text-sm text-destructive">{error}</p>}
        <button disabled={busy} className="w-full rounded-md bg-primary py-3 text-sm font-medium text-primary-foreground disabled:opacity-50">
          {busy ? "Order lag raha hai…" : `Order karein · ${formatRs(cart.total)}`}
        </button>
      </form>
    </div>
  );
}
