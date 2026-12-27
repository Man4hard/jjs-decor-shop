import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { dataDirectory } from "./catalog.server";

export function imageExtension(bytes: Uint8Array) {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
  if (Buffer.from(bytes.slice(0, 8)).equals(Buffer.from([137,80,78,71,13,10,26,10]))) return "png";
  if (Buffer.from(bytes.slice(0,4)).toString() === "RIFF" && Buffer.from(bytes.slice(8,12)).toString() === "WEBP") return "webp";
  throw new Error("Please provide a JPG, PNG or WebP image.");
}
export async function saveImage(bytes: Uint8Array) {
  if (!bytes.length || bytes.length > 2 * 1024 * 1024) throw new Error("The image must be smaller than 2 MB.");
  const extension = imageExtension(bytes);
  const dir = path.join(dataDirectory(), "images");
  await fs.mkdir(dir, { recursive: true, mode: 0o700 });
  const name = `${randomUUID()}.${extension}`;
  await fs.writeFile(path.join(dir, name), bytes, { mode: 0o600 });
  return { src: `/media/${name}` };
}
export async function imageResponse(name: string) {
  if (!/^[a-f0-9-]{36}\.(jpg|png|webp)$/.test(name)) return new Response("Not found", { status: 404 });
  try {
    const file = path.join(dataDirectory(), "images", name);
    if ((await fs.stat(file)).size > 2 * 1024 * 1024) return new Response("Not found", { status: 404 });
    const bytes = await fs.readFile(file);
    const ext = imageExtension(bytes);
    return new Response(new Uint8Array(bytes), { headers: { "Content-Type": `image/${ext === "jpg" ? "jpeg" : ext}`, "X-Content-Type-Options": "nosniff", "Cache-Control": "public, max-age=31536000, immutable" } });
  } catch { return new Response("Not found", { status: 404 }); }
}