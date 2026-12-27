import { createServerFn } from "@tanstack/react-start";
import { requireAdmin } from "./admin-auth.server";
import { saveImage } from "./media.server";

export const uploadProductImage = createServerFn({ method: "POST" }).inputValidator((d) => {
  if (!(d instanceof FormData)) throw new Error("Please provide an image.");
  const file = d.get("image");
  if (!(file instanceof File) || file.size === 0 || file.size > 2 * 1024 * 1024) throw new Error("The image must be smaller than 2 MB.");
  return d;
}).handler(async ({ data }) => {
  await requireAdmin();
  const file = data.get("image") as File;
  return saveImage(new Uint8Array(await file.arrayBuffer()));
});