import { createFileRoute, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { adminLogin, adminLogout, deleteCategory, deleteProduct, getAdmin, moveProduct, saveCategory, saveProduct, saveWhatsApp } from "@/lib/admin.functions";
import { uploadProductImage } from "@/lib/media.functions";
import { formatRs, type Product } from "@/lib/store-types";
import type { ProductEdit } from "@/lib/admin-schema";

export const Route = createFileRoute("/admin")({
  loader: () => getAdmin(),
  head: () => ({ meta: [
    { title: "Admin — jjsconnect" }, { name: "description", content: "jjsconnect store management." },
    { property: "og:title", content: "Admin — jjsconnect" }, { property: "og:description", content: "Store management." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex, nofollow" },
  ] }),
  errorComponent: ({ error }: ErrorComponentProps) => <div className="mx-auto max-w-xl px-4 py-16"><h1 className="text-3xl">Admin nahi khul saka</h1><p>{error instanceof Error ? error.message : "Dobara koshish karein."}</p></div>,
  notFoundComponent: () => <p>Admin nahi mila.</p>,
  component: AdminPage,
});
const field = "w-full rounded-md border bg-background px-3 py-2.5 text-sm";
const button = "rounded-md bg-primary px-4 py-2.5 text-sm text-primary-foreground disabled:opacity-50";
const secondary = "rounded-md border px-3 py-2 text-sm disabled:opacity-40";
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const plain = (s: string) => s.replace(/<br\s*\/?\s*>/gi, "\n").replace(/<[^>]*>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");

function AdminPage() {
  const data = Route.useLoaderData();
  const router = useRouter();
  const queryClient = useQueryClient();
  const loginFn = useServerFn(adminLogin), logoutFn = useServerFn(adminLogout);
  const productFn = useServerFn(saveProduct), deleteFn = useServerFn(deleteProduct), moveFn = useServerFn(moveProduct);
  const categoryFn = useServerFn(saveCategory), deleteCatFn = useServerFn(deleteCategory), whatsappFn = useServerFn(saveWhatsApp), imageFn = useServerFn(uploadProductImage);
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState<ProductEdit | null>(null);
  const [category, setCategory] = useState<{ id?: number; name: string; slug: string }>({ name: "", slug: "" });
  const mutation = useMutation({
    mutationFn: (action: () => Promise<unknown>) => action(),
    onSuccess: async () => {
      await queryClient.invalidateQueries();
      await router.invalidate();
    },
    onError: (error) => setMessage(error instanceof Error ? error.message : "Save nahi hua."),
  });
  const busy = mutation.isPending;
  const act = (action: () => Promise<unknown>, success: string) => {
    setMessage("");
    mutation.mutate(action, { onSuccess: () => setMessage(success) });
  };
  if (!data.authenticated) return (
    <div className="mx-auto max-w-md px-4 py-16">
      <p className="text-xs tracking-[0.2em] text-gold uppercase">jjsconnect · Owner access</p>
      <h1 className="mt-3 text-4xl font-semibold">Admin sign in</h1>
      <p className="mt-3 text-sm text-muted-foreground">Sirf store ke malik ke liye. Password kisi se share na karein.</p>
      {!data.configured && <p className="mt-4 rounded-md border p-3 text-sm">Hosting par ADMIN_PASSWORD (kam az kam 12 harf) aur ADMIN_SESSION_SECRET (32+ harf) set karein.</p>}
      <form className="mt-6 space-y-4" onSubmit={(e) => {
        e.preventDefault();
        const password = String(new FormData(e.currentTarget).get("password") ?? "");
        act(async () => { const result = await loginFn({ data: { password } }); if (!result.ok) throw new Error(result.message); }, "");
      }}>
        <label className="block text-sm">Admin password<input aria-label="Admin password" name="password" type="password" autoComplete="current-password" required maxLength={256} className={`${field} mt-2`} /></label>
        <button disabled={busy || !data.configured} className={`${button} w-full`}>{busy ? "Sign in ho raha hai…" : "Sign in"}</button>
      </form>
      {message && <p role="status" className="mt-4 text-sm">{message}</p>}
    </div>
  );
  const store = data.store;
  const revision = store.revision;
  const edit = (p: Product) => setEditing({ id: p.id, name: p.name, slug: p.slug, price: p.price, regularPrice: p.regularPrice, categoryId: p.categories[0]?.id ?? store.categories[0]?.id ?? 1, description: plain(p.description), image: p.images[0]?.src ?? "/images/living-room-lamp.jpg", featured: p.featured, inStock: p.inStock });
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4"><div><p className="text-xs tracking-[0.2em] text-gold uppercase">Owner dashboard</p><h1 className="text-4xl font-semibold">Apni store sambhalein</h1></div><button className={secondary} disabled={busy} onClick={() => act(() => logoutFn(), "")}>Sign out</button></div>
      <p className="mt-3 text-sm text-muted-foreground">Products, categories aur WhatsApp number yahan badlein. Save ke baad website par tabdeeli aa jayegi.</p>
      {message && <p role="status" className="mt-5 rounded-md border bg-card p-3 text-sm">{message}</p>}
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className="min-w-0">
          <div className="flex items-center justify-between gap-3"><h2 className="text-3xl">Products ({store.products.length})</h2><button className={button} disabled={busy || !store.categories.length} onClick={() => setEditing({ name: "", slug: "", price: 0, regularPrice: 0, categoryId: store.categories[0]?.id ?? 1, description: "", image: "/images/living-room-lamp.jpg", featured: false, inStock: true })}>Naya product</button></div>
          {editing && <form className="mt-5 space-y-4 rounded-md border bg-card p-5" onSubmit={(e) => { e.preventDefault(); act(async () => { await productFn({ data: { revision, product: editing } }); setEditing(null); }, "Product save ho gaya."); }}>
            <h3 className="text-2xl">{editing.id ? "Product badlein" : "Naya product"}</h3>
            <label className="block text-sm">Product ka naam<input aria-label="Product ka naam" className={`${field} mt-1`} required maxLength={150} value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value, ...(!editing.id ? { slug: slugify(e.target.value) } : {}) })} /></label>
            <label className="block text-sm">Product link<input aria-label="Product link" className={`${field} mt-1`} pattern="[a-z0-9]+(-[a-z0-9]+)*" required value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} /></label>
            <div className="grid grid-cols-2 gap-3"><label className="text-sm">Qeemat (Rs.)<input aria-label="Qeemat (Rs.)" type="number" min={0} max={10000000} step="0.01" required className={`${field} mt-1`} value={editing.price} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })} /></label><label className="text-sm">Asal qeemat (Rs.)<input aria-label="Asal qeemat (Rs.)" type="number" min={editing.price} max={10000000} step="0.01" required className={`${field} mt-1`} value={editing.regularPrice} onChange={(e) => setEditing({ ...editing, regularPrice: Number(e.target.value) })} /></label></div>
            <label className="block text-sm">Category<select aria-label="Product category" className={`${field} mt-1`} value={editing.categoryId} onChange={(e) => setEditing({ ...editing, categoryId: Number(e.target.value) })}>{store.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
            <label className="block text-sm">Tafseel<textarea aria-label="Tafseel" className={`${field} mt-1 min-h-28`} maxLength={5000} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></label>
            <div className="flex flex-wrap items-center gap-4"><img src={editing.image} alt="Product ki tasveer" width={80} height={80} className="size-20 rounded-md object-cover" /><label className="min-w-0 flex-1 text-sm">Tasveer (JPG, PNG, WebP · 2 MB tak)<input aria-label="Product ki tasveer upload karein" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} className="mt-2 block w-full text-sm" onChange={(e) => {
              const file = e.target.files?.[0]; if (!file) return;
              const form = new FormData(); form.set("image", file);
              act(async () => { const result = await imageFn({ data: form }); setEditing((current) => current ? { ...current, image: result.src } : current); }, "Tasveer upload ho gayi. Product save karein.");
            }} /></label></div>
            <div className="flex flex-wrap gap-5 text-sm"><label><input type="checkbox" checked={editing.featured} onChange={(e) => setEditing({ ...editing, featured: e.target.checked })} /> Home par featured</label><label><input type="checkbox" checked={editing.inStock} onChange={(e) => setEditing({ ...editing, inStock: e.target.checked })} /> Stock mein maujood</label></div>
            <div className="flex gap-3"><button className={button} disabled={busy}>Product save karein</button><button type="button" className={secondary} disabled={busy} onClick={() => setEditing(null)}>Cancel</button></div>
          </form>}
          <ul className="mt-5 divide-y rounded-md border bg-card">{store.products.map((p, index) => <li key={p.id} className="flex flex-wrap items-center gap-3 p-4"><img src={p.images[0]?.src} alt="" width={56} height={56} loading="lazy" className="size-14 rounded-md object-cover" /><div className="min-w-0 flex-1"><h3 className="font-medium">{p.name}</h3><p className="text-sm text-muted-foreground">{formatRs(p.price)} · {p.categories[0]?.name} · {p.inStock ? "In stock" : "Out of stock"}</p></div><div className="flex flex-wrap gap-2"><button aria-label={`${p.name} upar karein`} className={secondary} disabled={busy || index === 0} onClick={() => act(() => moveFn({ data: { revision, id: p.id, direction: "up" } }), "Tarteeb save ho gayi.")}>↑</button><button aria-label={`${p.name} neeche karein`} className={secondary} disabled={busy || index === store.products.length - 1} onClick={() => act(() => moveFn({ data: { revision, id: p.id, direction: "down" } }), "Tarteeb save ho gayi.")}>↓</button><button className={secondary} disabled={busy} onClick={() => edit(p)}>Badlein</button><button aria-label={`${p.name} hatayein`} className={secondary} disabled={busy} onClick={() => { if (window.confirm(`"${p.name}" hata dein?`)) act(() => deleteFn({ data: { revision, id: p.id } }), "Product hata diya."); }}>Hatayein</button></div></li>)}</ul>
        </section>
        <aside className="space-y-6">
          <form key={store.whatsappNumber} className="space-y-3 rounded-md border bg-card p-5" onSubmit={(e) => { e.preventDefault(); const number = String(new FormData(e.currentTarget).get("number") ?? ""); act(() => whatsappFn({ data: { revision, number } }), "WhatsApp number save ho gaya."); }}><h2 className="text-2xl">WhatsApp number</h2><p className="text-sm text-muted-foreground">Orders aur tamam WhatsApp buttons isi number par jayenge.</p><label className="block text-sm">Country code ke saath number<input aria-label="WhatsApp number" name="number" type="tel" required maxLength={30} defaultValue={`+${store.whatsappNumber}`} className={`${field} mt-1`} /></label><button className={button} disabled={busy}>Number save karein</button></form>
          <section className="space-y-4 rounded-md border bg-card p-5"><h2 className="text-2xl">Categories</h2><ul className="space-y-3">{store.categories.map((c) => <li key={c.id} className="border-b pb-3"><p className="text-sm font-medium">{c.name} ({c.count})</p><div className="mt-2 flex gap-2"><button className={secondary} disabled={busy} onClick={() => setCategory({ id: c.id, name: c.name, slug: c.slug })}>Badlein</button><button aria-label={`${c.name} category hatayein`} className={secondary} disabled={busy || c.count > 0} onClick={() => { if (window.confirm(`"${c.name}" category hata dein?`)) act(() => deleteCatFn({ data: { revision, id: c.id } }), "Category hata di."); }}>Hatayein</button></div></li>)}</ul><form className="space-y-3" onSubmit={(e) => { e.preventDefault(); act(async () => { await categoryFn({ data: { revision, category } }); setCategory({ name: "", slug: "" }); }, "Category save ho gayi."); }}><label className="block text-sm">Category ka naam<input aria-label="Category ka naam" className={`${field} mt-1`} required value={category.name} onChange={(e) => setCategory({ ...category, name: e.target.value, ...(!category.id ? { slug: slugify(e.target.value) } : {}) })} /></label><label className="block text-sm">Category link<input aria-label="Category link" className={`${field} mt-1`} required pattern="[a-z0-9]+(-[a-z0-9]+)*" value={category.slug} onChange={(e) => setCategory({ ...category, slug: e.target.value })} /></label><button className={button} disabled={busy}>Category save karein</button>{category.id && <button type="button" className={`${secondary} ml-2`} onClick={() => setCategory({ name: "", slug: "" })}>Cancel</button>}</form></section>
        </aside>
      </div>
    </div>
  );
}