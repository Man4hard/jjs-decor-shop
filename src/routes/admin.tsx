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
  errorComponent: ({ error }: ErrorComponentProps) => <div className="mx-auto max-w-xl px-4 py-16"><h1 className="text-3xl">The admin page could not be loaded</h1><p>{error instanceof Error ? error.message : "Please try again."}</p></div>,
  notFoundComponent: () => <p>Admin page not found.</p>,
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
    onError: (error) => setMessage(error instanceof Error ? error.message : "Could not save changes."),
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
      <p className="mt-3 text-sm text-muted-foreground">For the store owner only. Never share your password.</p>
      {!data.configured && <p className="mt-4 rounded-md border p-3 text-sm">Set ADMIN_PASSWORD (at least 12 characters) and ADMIN_SESSION_SECRET (at least 32 characters) on your hosting.</p>}
      <form className="mt-6 space-y-4" onSubmit={(e) => {
        e.preventDefault();
        const password = String(new FormData(e.currentTarget).get("password") ?? "");
        act(async () => { const result = await loginFn({ data: { password } }); if (!result.ok) throw new Error(result.message); }, "");
      }}>
        <label className="block text-sm">Admin password<input aria-label="Admin password" name="password" type="password" autoComplete="current-password" required maxLength={256} className={`${field} mt-2`} /></label>
        <button disabled={busy || !data.configured} className={`${button} w-full`}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
      {message && <p role="status" className="mt-4 text-sm">{message}</p>}
    </div>
  );
  const store = data.store;
  const revision = store.revision;
  const edit = (p: Product) => setEditing({ id: p.id, name: p.name, slug: p.slug, price: p.price, regularPrice: p.regularPrice, categoryId: p.categories[0]?.id ?? store.categories[0]?.id ?? 1, description: plain(p.description), image: p.images[0]?.src ?? "/images/living-room-lamp.jpg", featured: p.featured, inStock: p.inStock });
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4"><div><p className="text-xs tracking-[0.2em] text-gold uppercase">Owner dashboard</p><h1 className="text-4xl font-semibold">Manage your store</h1></div><button className={secondary} disabled={busy} onClick={() => act(() => logoutFn(), "")}>Sign out</button></div>
      <p className="mt-3 text-sm text-muted-foreground">Manage products, categories and your WhatsApp number here. Changes appear on the website after you save.</p>
      {message && <p role="status" className="mt-5 rounded-md border bg-card p-3 text-sm">{message}</p>}
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className="min-w-0">
          <div className="flex items-center justify-between gap-3"><h2 className="text-3xl">Products ({store.products.length})</h2><button className={button} disabled={busy || !store.categories.length} onClick={() => setEditing({ name: "", slug: "", price: 0, regularPrice: 0, categoryId: store.categories[0]?.id ?? 1, description: "", image: "/images/living-room-lamp.jpg", featured: false, inStock: true })}>New product</button></div>
          {editing && <form className="mt-5 space-y-4 rounded-md border bg-card p-5" onSubmit={(e) => { e.preventDefault(); act(async () => { await productFn({ data: { revision, product: editing } }); setEditing(null); }, "Product saved."); }}>
            <h3 className="text-2xl">{editing.id ? "Edit product" : "New product"}</h3>
            <label className="block text-sm">Product name<input aria-label="Product name" className={`${field} mt-1`} required maxLength={150} value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value, ...(!editing.id ? { slug: slugify(e.target.value) } : {}) })} /></label>
            <label className="block text-sm">Product link<input aria-label="Product link" className={`${field} mt-1`} pattern="[a-z0-9]+(-[a-z0-9]+)*" required value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} /></label>
            <div className="grid grid-cols-2 gap-3"><label className="text-sm">Price (Rs.)<input aria-label="Price (Rs.)" type="number" min={0} max={10000000} step="0.01" required className={`${field} mt-1`} value={editing.price} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })} /></label><label className="text-sm">Regular price (Rs.)<input aria-label="Regular price (Rs.)" type="number" min={editing.price} max={10000000} step="0.01" required className={`${field} mt-1`} value={editing.regularPrice} onChange={(e) => setEditing({ ...editing, regularPrice: Number(e.target.value) })} /></label></div>
            <label className="block text-sm">Category<select aria-label="Product category" className={`${field} mt-1`} value={editing.categoryId} onChange={(e) => setEditing({ ...editing, categoryId: Number(e.target.value) })}>{store.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
            <label className="block text-sm">Description<textarea aria-label="Description" className={`${field} mt-1 min-h-28`} maxLength={5000} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></label>
            <div className="flex flex-wrap items-center gap-4"><img src={editing.image} alt="Product image" width={80} height={80} className="size-20 rounded-md object-cover" /><label className="min-w-0 flex-1 text-sm">Image (JPG, PNG, WebP · up to 2 MB)<input aria-label="Upload product image" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} className="mt-2 block w-full text-sm" onChange={(e) => {
              const file = e.target.files?.[0]; if (!file) return;
              const form = new FormData(); form.set("image", file);
              act(async () => { const result = await imageFn({ data: form }); setEditing((current) => current ? { ...current, image: result.src } : current); }, "Image uploaded. Save the product.");
            }} /></label></div>
            <div className="flex flex-wrap gap-5 text-sm"><label><input type="checkbox" checked={editing.featured} onChange={(e) => setEditing({ ...editing, featured: e.target.checked })} /> Featured on home page</label><label><input type="checkbox" checked={editing.inStock} onChange={(e) => setEditing({ ...editing, inStock: e.target.checked })} /> In stock</label></div>
            <div className="flex gap-3"><button className={button} disabled={busy}>Save product</button><button type="button" className={secondary} disabled={busy} onClick={() => setEditing(null)}>Cancel</button></div>
          </form>}
          <ul className="mt-5 divide-y rounded-md border bg-card">{store.products.map((p, index) => <li key={p.id} className="flex flex-wrap items-center gap-3 p-4"><img src={p.images[0]?.src} alt="" width={56} height={56} loading="lazy" className="size-14 rounded-md object-cover" /><div className="min-w-0 flex-1"><h3 className="font-medium">{p.name}</h3><p className="text-sm text-muted-foreground">{formatRs(p.price)} · {p.categories[0]?.name} · {p.inStock ? "In stock" : "Out of stock"}</p></div><div className="flex flex-wrap gap-2"><button aria-label={`Move ${p.name} up`} className={secondary} disabled={busy || index === 0} onClick={() => act(() => moveFn({ data: { revision, id: p.id, direction: "up" } }), "Product order saved.")}>↑</button><button aria-label={`Move ${p.name} down`} className={secondary} disabled={busy || index === store.products.length - 1} onClick={() => act(() => moveFn({ data: { revision, id: p.id, direction: "down" } }), "Product order saved.")}>↓</button><button className={secondary} disabled={busy} onClick={() => edit(p)}>Edit</button><button aria-label={`Delete ${p.name}`} className={secondary} disabled={busy} onClick={() => { if (window.confirm(`Delete "${p.name}"?`)) act(() => deleteFn({ data: { revision, id: p.id } }), "Product deleted."); }}>Delete</button></div></li>)}</ul>
        </section>
        <aside className="space-y-6">
          <form key={store.whatsappNumber} className="space-y-3 rounded-md border bg-card p-5" onSubmit={(e) => { e.preventDefault(); const number = String(new FormData(e.currentTarget).get("number") ?? ""); act(() => whatsappFn({ data: { revision, number } }), "WhatsApp number saved."); }}><h2 className="text-2xl">WhatsApp number</h2><p className="text-sm text-muted-foreground">Orders and all WhatsApp buttons will use this number.</p><label className="block text-sm">Number with country code<input aria-label="WhatsApp number" name="number" type="tel" required maxLength={30} defaultValue={`+${store.whatsappNumber}`} className={`${field} mt-1`} /></label><button className={button} disabled={busy}>Save number</button></form>
          <section className="space-y-4 rounded-md border bg-card p-5"><h2 className="text-2xl">Categories</h2><ul className="space-y-3">{store.categories.map((c) => <li key={c.id} className="border-b pb-3"><p className="text-sm font-medium">{c.name} ({c.count})</p><div className="mt-2 flex gap-2"><button className={secondary} disabled={busy} onClick={() => setCategory({ id: c.id, name: c.name, slug: c.slug })}>Edit</button><button aria-label={`Delete ${c.name} category`} className={secondary} disabled={busy || c.count > 0} onClick={() => { if (window.confirm(`Delete the "${c.name}" category?`)) act(() => deleteCatFn({ data: { revision, id: c.id } }), "Category deleted."); }}>Delete</button></div></li>)}</ul><form className="space-y-3" onSubmit={(e) => { e.preventDefault(); act(async () => { await categoryFn({ data: { revision, category } }); setCategory({ name: "", slug: "" }); }, "Category saved."); }}><label className="block text-sm">Category name<input aria-label="Category name" className={`${field} mt-1`} required value={category.name} onChange={(e) => setCategory({ ...category, name: e.target.value, ...(!category.id ? { slug: slugify(e.target.value) } : {}) })} /></label><label className="block text-sm">Category link<input aria-label="Category link" className={`${field} mt-1`} required pattern="[a-z0-9]+(-[a-z0-9]+)*" value={category.slug} onChange={(e) => setCategory({ ...category, slug: e.target.value })} /></label><button className={button} disabled={busy}>Save category</button>{category.id && <button type="button" className={`${secondary} ml-2`} onClick={() => setCategory({ name: "", slug: "" })}>Cancel</button>}</form></section>
        </aside>
      </div>
    </div>
  );
}