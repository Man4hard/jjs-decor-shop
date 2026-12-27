import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { applyProduct, initialStore, readStore, updateStore } from "@/lib/catalog.server";
import { phoneSchema, productEditSchema } from "@/lib/admin-schema";
import { buildOrder } from "@/lib/orders";
import { imageExtension, imageResponse, saveImage } from "@/lib/media.server";

const session = vi.hoisted(() => ({ data: {} as { passwordHash?: string }, update: vi.fn(), clear: vi.fn() }));
vi.mock("@tanstack/react-start/server", () => ({
  useSession: vi.fn(async () => session), setResponseHeader: vi.fn(), getRequestUrl: () => new URL("http://localhost:8080/admin"),
}));
import { isAdmin, passwordHash, passwordMatches, requireAdmin } from "@/lib/admin-auth.server";

let dir = "";
beforeEach(async () => {
  dir = await fs.mkdtemp(path.join(os.tmpdir(), "jjs-admin-test-"));
  vi.stubEnv("JJS_DATA_DIR", dir);
  session.data = {};
});
afterEach(async () => { vi.unstubAllEnvs(); await fs.rm(dir, { recursive: true, force: true }); });
const edit = { id: 101, name: "New Lamp", slug: "new-lamp", price: 4000, regularPrice: 5000, categoryId: 1, description: "A lamp", image: "/images/living-room-lamp.jpg", featured: true, inStock: true };
describe("owner admin", () => {
  it("saves products and WhatsApp settings durably and prices checkout from edited catalog", async () => {
    await updateStore(0, (store) => { applyProduct(store, edit); store.whatsappNumber = phoneSchema.parse("+92 334 6606665"); });
    const saved = await readStore();
    expect(saved.whatsappNumber).toBe("923346606665");
    expect(saved.products.find((p) => p.id === 101)?.name).toBe("New Lamp");
    const order = buildOrder({ name: "Ali", phone: "0300", email: "", address: "Street", city: "Lahore", notes: "", items: [{ productId: 101, quantity: 2 }] }, saved.products, "TEST");
    expect(order.total).toBe(8000);
  });
  it("rejects stale saves instead of overwriting newer edits", async () => {
    await updateStore(0, (s) => { s.whatsappNumber = "923346606665"; });
    await expect(updateStore(0, (s) => { s.whatsappNumber = "441234567890"; })).rejects.toThrow("The catalog has changed");
    expect((await readStore()).whatsappNumber).toBe("923346606665");
  });
  it("allows adding and deleting catalog products", async () => {
    const { id: _id, ...newProduct } = edit;
    await updateStore(0, (s) => applyProduct(s, newProduct));
    expect((await readStore()).products).toHaveLength(9);
    await updateStore(1, (s) => { s.products = s.products.filter((p) => p.slug !== "new-lamp"); });
    expect((await readStore()).products).toHaveLength(8);
  });
  it("rejects missing categories, duplicate product links and invalid prices", () => {
    expect(() => applyProduct(initialStore(), { ...edit, categoryId: 999 })).toThrow("Category");
    expect(() => applyProduct(initialStore(), { ...edit, slug: "ivory-ceramic-vase" })).toThrow("link");
    expect(productEditSchema.safeParse({ ...edit, price: 6000 }).success).toBe(false);
  });
  it("treats admin descriptions as text, not executable HTML", () => {
    const store = initialStore();
    applyProduct(store, { ...edit, description: '<script>alert("x")</script>' });
    expect(store.products[0]?.description).not.toContain("<script>");
    expect(store.products[0]?.description).toContain("&lt;script&gt;");
  });
  it("normalizes a WhatsApp number and rejects invalid numbers", () => {
    expect(phoneSchema.parse("+92 334 6606665")).toBe("923346606665");
    expect(phoneSchema.safeParse("hello").success).toBe(false);
  });
  it("checks the owner password on the server and revokes access after a change", async () => {
    const password = randomBytes(24).toString("hex");
    vi.stubEnv("ADMIN_PASSWORD", password);
    vi.stubEnv("ADMIN_SESSION_SECRET", randomBytes(32).toString("hex"));
    expect(passwordMatches(password, password)).toBe(true);
    expect(passwordMatches("wrong", password)).toBe(false);
    expect(passwordMatches("short", "short")).toBe(false);
    await expect(requireAdmin()).rejects.toThrow("sign in");
    session.data.passwordHash = passwordHash(password).toString("hex");
    expect(await isAdmin()).toBe(true);
    vi.stubEnv("ADMIN_PASSWORD", randomBytes(24).toString("hex"));
    expect(await isAdmin()).toBe(false);
  });
  it("stores a supported photo and serves only validated photo filenames", async () => {
    const png = Buffer.from([137,80,78,71,13,10,26,10]);
    expect(imageExtension(png)).toBe("png");
    expect(() => imageExtension(Buffer.from("<svg/>"))).toThrow("JPG");
    const image = await saveImage(png);
    const response = await imageResponse(image.src.split("/").pop()!);
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("image/png");
    expect((await imageResponse("../store.json")).status).toBe(404);
    await expect(saveImage(new Uint8Array(2 * 1024 * 1024 + 1))).rejects.toThrow("2 MB");
  });
});