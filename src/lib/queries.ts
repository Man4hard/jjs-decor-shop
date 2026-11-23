import { queryOptions } from "@tanstack/react-query";
import { getCategories, getProduct, getProducts } from "./store.functions";
import type { ProductQuery } from "./store-types";

export const categoriesQuery = () =>
  queryOptions({ queryKey: ["categories"], queryFn: () => getCategories(), staleTime: 60_000 });
export const productsQuery = (q: ProductQuery) =>
  queryOptions({ queryKey: ["products", q], queryFn: () => getProducts({ data: q }), staleTime: 60_000 });
export const productQuery = (slug: string) =>
  queryOptions({ queryKey: ["product", slug], queryFn: () => getProduct({ data: { slug } }), staleTime: 60_000 });
