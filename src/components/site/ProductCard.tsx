import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { useCart } from "@/lib/cart";
import { formatRs, type Product } from "@/lib/store-types";

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  const img = product.images[0];
  return (
    <div className="group">
      <Link to="/product/$slug" params={{ slug: product.slug }} className="relative block aspect-[4/5] overflow-hidden rounded-md bg-muted">
        {img && <img src={img.src} alt={img.alt} loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />}
        {product.onSale && <span className="absolute top-3 left-3 rounded-sm bg-gold px-2 py-0.5 text-xs font-medium text-gold-foreground">Sale</span>}
        {!product.inStock && <span className="absolute top-3 left-3 rounded-sm bg-ink px-2 py-0.5 text-xs text-ink-foreground">Stock khatam</span>}
      </Link>
      <div className="mt-3 space-y-1">
        <p className="text-xs tracking-wider text-muted-foreground uppercase">{product.categories[0]?.name}</p>
        <Link to="/product/$slug" params={{ slug: product.slug }} className="block font-display text-lg leading-tight font-semibold hover:text-gold">{product.name}</Link>
        <div className="flex items-baseline gap-2">
          <span className="font-medium">{formatRs(product.price)}</span>
          {product.onSale && <span className="text-sm text-muted-foreground line-through">{formatRs(product.regularPrice)}</span>}
        </div>
        <button
          disabled={!product.inStock}
          onClick={() => { add(product); toast.success(`${product.name} cart mein daal diya`); }}
          className="mt-2 w-full rounded-md border border-primary py-2 text-sm transition-colors hover:bg-primary hover:text-primary-foreground disabled:opacity-40"
        >
          Cart mein daalein
        </button>
      </div>
    </div>
  );
}

export function NotConnectedNote({ connected }: { connected: boolean }) {
  if (connected) return null;
  return <p className="mx-auto max-w-7xl px-4 pt-4 text-center text-xs text-muted-foreground">Yeh namoone ke products hain — store judte hi aap ke asal products nazar aayenge.</p>;
}
