import type { Category, Product } from "./store-types";

// The store's whole catalog. List order is the order shown on the site.
// Images are files in public/images so the site runs on any Node.js host.
const img = "/images/living-room-lamp.jpg";

const cat = (id: number, name: string, slug: string) => ({ id, name, slug });
const lamps = cat(1, "Lamps", "lamps");
const vases = cat(2, "Vases", "vases");
const wall = cat(3, "Wall Decor", "wall-decor");
const cushions = cat(4, "Cushions", "cushions");

const mk = (
  id: number, name: string, price: number, c: { id: number; name: string; slug: string },
  about: string, opts: { sale?: number; featured?: boolean; inStock?: boolean } = {},
): Product => ({
  id,
  name,
  slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  price: opts.sale ?? price,
  regularPrice: price,
  onSale: opts.sale !== undefined,
  featured: opts.featured ?? false,
  images: [{ src: img, alt: name }],
  categories: [c],
  shortDescription: `<p>${about}</p>`,
  description: `<p>${about}</p>`,
  inStock: opts.inStock ?? true,
});

export const products: Product[] = [
  mk(101, "Brass Dome Pendant Lamp", 12500, lamps, "A polished brass pendant lamp that casts warm light over your dining table or lounge.", { sale: 10900, featured: true }),
  mk(102, "Ivory Ceramic Vase", 3800, vases, "A handcrafted ivory ceramic vase for fresh or dried flowers.", { featured: true }),
  mk(103, "Gold Leaf Wall Art", 7200, wall, "Gold leaf wall art that turns a plain wall into an elegant focal point.", { featured: true }),
  mk(104, "Velvet Olive Cushion", 2200, cushions, "A soft olive velvet cushion for your sofa or bed.", { featured: true }),
  mk(105, "Marble Table Lamp", 9500, lamps, "A table lamp with a genuine marble base, perfect for a side table."),
  mk(106, "Matte Black Bud Vase", 1900, vases, "A small matte black vase for one or two stems.", { sale: 1600 }),
  mk(107, "Abstract Canvas Duo", 8800, wall, "A set of two abstract canvases for your lounge or bedroom wall."),
  mk(108, "Linen Throw Cushion", 2600, cushions, "A light natural linen cushion that complements sofas of every colour."),
];

export const categories: Category[] = [lamps, vases, wall, cushions].map((c) => ({
  ...c,
  image: img,
  count: products.filter((p) => p.categories.some((pc) => pc.id === c.id)).length,
}));
