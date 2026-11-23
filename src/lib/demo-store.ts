import type { Category, Product } from "./store-types";
import hero from "@/assets/living-room-lamp.jpg.asset.json";

// Shown only until the WooCommerce store is connected.
const img = hero.url;
export const demoCategories: Category[] = [
  { id: 1, name: "Lamps", slug: "lamps", image: img, count: 4 },
  { id: 2, name: "Vases", slug: "vases", image: img, count: 3 },
  { id: 3, name: "Wall Decor", slug: "wall-decor", image: img, count: 2 },
  { id: 4, name: "Cushions", slug: "cushions", image: img, count: 2 },
];
const mk = (id: number, name: string, price: number, cat: Category, sale?: number): Product => ({
  id,
  name,
  slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  price: sale ?? price,
  regularPrice: price,
  onSale: sale !== undefined,
  images: [{ src: img, alt: name }],
  categories: [{ id: cat.id, name: cat.name, slug: cat.slug }],
  shortDescription: "<p>Demo product — aap ki store judne ke baad yahan asal products dikhenge.</p>",
  description: "<p>Demo product — aap ki store judne ke baad yahan asal products dikhenge.</p>",
  inStock: true,
});
const [l, v, w, c] = demoCategories as [Category, Category, Category, Category];
export const demoProducts: Product[] = [
  mk(101, "Brass Dome Pendant Lamp", 12500, l, 10900),
  mk(102, "Ivory Ceramic Vase", 3800, v),
  mk(103, "Gold Leaf Wall Art", 7200, w),
  mk(104, "Velvet Olive Cushion", 2200, c),
  mk(105, "Marble Table Lamp", 9500, l),
  mk(106, "Matte Black Bud Vase", 1900, v, 1600),
  mk(107, "Abstract Canvas Duo", 8800, w),
  mk(108, "Linen Throw Cushion", 2600, c),
];
