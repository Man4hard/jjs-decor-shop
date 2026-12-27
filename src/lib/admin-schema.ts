import { z } from "zod";

export const phoneSchema = z.string().trim().max(30).transform((s) => s.replace(/[\s()+-]/g, "")).pipe(z.string().regex(/^[1-9]\d{7,14}$/, "Enter a valid WhatsApp number with its country code."));
export const productEditSchema = z.object({
  id: z.number().int().positive().optional(),
  name: z.string().trim().min(1).max(150),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(180),
  price: z.number().finite().min(0).max(10000000),
  regularPrice: z.number().finite().min(0).max(10000000),
  categoryId: z.number().int().positive(),
  description: z.string().trim().max(5000),
  image: z.string().regex(/^\/(?:images\/[a-zA-Z0-9._-]+|media\/[a-f0-9-]+\.(?:jpg|png|webp))$/),
  featured: z.boolean(), inStock: z.boolean(),
}).refine((p) => p.regularPrice >= p.price, { message: "The regular price cannot be lower than the sale price." });
export type ProductEdit = z.infer<typeof productEditSchema>;
export const revisionSchema = z.number().int().nonnegative();
export const categoryEditSchema = z.object({ id: z.number().int().positive().optional(), name: z.string().trim().min(1).max(100), slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(100) });