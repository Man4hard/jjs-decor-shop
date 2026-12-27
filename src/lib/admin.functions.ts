import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { adminConfigured, isAdmin, requireAdmin, signInAdmin, signOutAdmin } from "./admin-auth.server";
import { applyProduct, countedCategories, readStore, updateStore } from "./catalog.server";
import { categoryEditSchema, phoneSchema, productEditSchema, revisionSchema } from "./admin-schema";

export const getAdmin = createServerFn({ method: "GET" }).handler(async () => {
  if (!await isAdmin()) return { authenticated: false as const, configured: adminConfigured() };
  const store = await readStore();
  return { authenticated: true as const, configured: true, store: { ...store, categories: countedCategories(store) } };
});
export const adminLogin = createServerFn({ method: "POST" }).inputValidator((d) => z.object({ password: z.string().min(1).max(256) }).parse(d)).handler(({ data }) => signInAdmin(data.password));
export const adminLogout = createServerFn({ method: "POST" }).handler(() => signOutAdmin());
export const saveProduct = createServerFn({ method: "POST" }).inputValidator((d) => z.object({ revision: revisionSchema, product: productEditSchema }).parse(d)).handler(async ({ data }) => {
  await requireAdmin();
  return updateStore(data.revision, (store) => applyProduct(store, data.product));
});
export const deleteProduct = createServerFn({ method: "POST" }).inputValidator((d) => z.object({ revision: revisionSchema, id: z.number().int().positive() }).parse(d)).handler(async ({ data }) => {
  await requireAdmin();
  return updateStore(data.revision, (store) => { store.products = store.products.filter((p) => p.id !== data.id); });
});
export const moveProduct = createServerFn({ method: "POST" }).inputValidator((d) => z.object({ revision: revisionSchema, id: z.number().int().positive(), direction: z.enum(["up", "down"]) }).parse(d)).handler(async ({ data }) => {
  await requireAdmin();
  return updateStore(data.revision, (store) => {
    const index = store.products.findIndex((p) => p.id === data.id);
    const next = index + (data.direction === "up" ? -1 : 1);
    const a = store.products[index], b = store.products[next];
    if (a && b) { store.products[index] = b; store.products[next] = a; }
  });
});
export const saveCategory = createServerFn({ method: "POST" }).inputValidator((d) => z.object({ revision: revisionSchema, category: categoryEditSchema }).parse(d)).handler(async ({ data }) => {
  await requireAdmin();
  return updateStore(data.revision, (store) => {
    const c = data.category;
    if (store.categories.some((x) => x.slug === c.slug && x.id !== c.id)) throw new Error("Category link pehle se istemal ho raha hai.");
    const id = c.id ?? Date.now();
    const category = { id, name: c.name, slug: c.slug, image: "/images/living-room-lamp.jpg", count: 0 };
    const index = store.categories.findIndex((x) => x.id === id);
    if (c.id && index < 0) throw new Error("Category nahi mili.");
    if (index < 0) store.categories.push(category); else store.categories[index] = category;
    store.products = store.products.map((p) => ({ ...p, categories: p.categories.map((x) => x.id === id ? { id, name: c.name, slug: c.slug } : x) }));
  });
});
export const deleteCategory = createServerFn({ method: "POST" }).inputValidator((d) => z.object({ revision: revisionSchema, id: z.number().int().positive() }).parse(d)).handler(async ({ data }) => {
  await requireAdmin();
  return updateStore(data.revision, (store) => {
    if (store.products.some((p) => p.categories.some((c) => c.id === data.id))) throw new Error("Pehle is category ke products doosri category mein le jayein.");
    store.categories = store.categories.filter((c) => c.id !== data.id);
  });
});
export const saveWhatsApp = createServerFn({ method: "POST" }).inputValidator((d) => z.object({ revision: revisionSchema, number: phoneSchema }).parse(d)).handler(async ({ data }) => {
  await requireAdmin();
  return updateStore(data.revision, (store) => { store.whatsappNumber = data.number; });
});