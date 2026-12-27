export type Category = { id: number; name: string; slug: string; image: string | null; count: number };
export type Product = {
  id: number;
  name: string;
  slug: string;
  price: number;
  regularPrice: number;
  onSale: boolean;
  featured: boolean;
  images: { src: string; alt: string }[];
  categories: { id: number; name: string; slug: string }[];
  shortDescription: string;
  description: string;
  inStock: boolean;
};
export type ProductQuery = {
  category?: string | undefined;
  search?: string | undefined;
  featured?: boolean | undefined;
  sort?: "default" | "price-asc" | "price-desc" | "newest" | undefined;
  perPage?: number | undefined;
};

export function formatRs(n: number) {
  return "Rs." + Math.round(n).toLocaleString("en-PK");
}

export const WHATSAPP_NUMBER = "923346606665";
