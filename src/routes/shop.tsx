import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { categoriesQuery, productsQuery } from "@/lib/queries";
import { NotConnectedNote, ProductCard } from "@/components/site/ProductCard";
import type { ProductQuery } from "@/lib/store-types";

type Sort = NonNullable<ProductQuery["sort"]>;
const sorts: Sort[] = ["default", "newest", "price-asc", "price-desc"];
const sortLabel: Record<Sort, string> = { default: "Hamari tarteeb", newest: "Naye pehle", "price-asc": "Qeemat: kam se zyada", "price-desc": "Qeemat: zyada se kam" };

export const Route = createFileRoute("/shop")({
  validateSearch: (s: Record<string, unknown>): { category?: string | undefined; q?: string | undefined; sort?: Sort | undefined } => ({
    category: typeof s["category"] === "string" ? s["category"] : undefined,
    q: typeof s["q"] === "string" ? s["q"] : undefined,
    sort: sorts.includes(s["sort"] as Sort) ? (s["sort"] as Sort) : undefined,
  }),
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) =>
    Promise.all([
      context.queryClient.ensureQueryData(categoriesQuery()),
      context.queryClient.ensureQueryData(productsQuery({ category: deps.category, search: deps.q, sort: deps.sort, perPage: 48 })),
    ]),
  head: () => ({
    meta: [
      { title: "Shop — jjsconnect Home Decor" },
      { name: "description", content: "Tamam lamps, vases, wall decor aur cushions dekhein aur order karein." },
      { property: "og:title", content: "Shop — jjsconnect" },
      { property: "og:description", content: "Tamam home decor products ek jagah." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Shop,
});

function Shop() {
  const s = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: cats } = useSuspenseQuery(categoriesQuery());
  const { data } = useSuspenseQuery(productsQuery({ category: s.category, search: s.q, sort: s.sort, perPage: 48 }));
  const active = cats.categories.find((c) => c.slug === s.category);
  const chip = "shrink-0 rounded-full border px-4 py-1.5 text-sm transition-colors";
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-5xl font-semibold">{active?.name ?? (s.q ? `“${s.q}” ke nataij` : "Tamam products")}</h1>
      <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
        <Link to="/shop" search={{ ...s, category: undefined }} className={`${chip} ${!s.category ? "bg-primary text-primary-foreground" : ""}`}>Sab</Link>
        {cats.categories.map((c) => (
          <Link key={c.id} to="/shop" search={{ ...s, category: c.slug }} className={`${chip} ${s.category === c.slug ? "bg-primary text-primary-foreground" : ""}`}>{c.name}</Link>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
        <span>{data.products.length} products</span>
        <select aria-label="Tarteeb" value={s.sort ?? "default"} onChange={(e) => navigate({ search: { ...s, sort: e.target.value === "default" ? undefined : (e.target.value as Sort) } })} className="rounded-md border bg-card px-2 py-1.5 text-foreground">
          {sorts.map((o) => <option key={o} value={o}>{sortLabel[o]}</option>)}
        </select>
      </div>
      {data.products.length === 0 ? (
        <p className="py-20 text-center text-muted-foreground">Koi product nahi mila.</p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
          {data.products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
      <NotConnectedNote connected={data.connected} />
    </div>
  );
}
