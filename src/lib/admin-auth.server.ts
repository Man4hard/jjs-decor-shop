import { createHash, timingSafeEqual } from "node:crypto";
import { getRequestUrl, setResponseHeader, useSession } from "@tanstack/react-start/server";

export function passwordHash(password: string) { return createHash("sha256").update(password, "utf8").digest(); }
export function passwordMatches(candidate: string, expected: string) {
  return expected.length >= 12 && timingSafeEqual(passwordHash(candidate), passwordHash(expected));
}
function expectedPassword() { return process.env["ADMIN_PASSWORD"] ?? ""; }
export function adminConfigured() { return expectedPassword().length >= 12 && (process.env["ADMIN_SESSION_SECRET"]?.length ?? 0) >= 32; }
async function adminSession() {
  setResponseHeader("Cache-Control", "no-store");
  const url = getRequestUrl();
  const local = ["localhost", "127.0.0.1"].includes(url.hostname) && url.protocol === "http:";
  return useSession<{ passwordHash?: string }>({
    name: "jjs-owner-v1", password: process.env["ADMIN_SESSION_SECRET"]!, maxAge: 60 * 60 * 8,
    cookie: { httpOnly: true, secure: !local, sameSite: local ? "lax" : "none", partitioned: !local, path: "/" },
  });
}
export async function isAdmin() {
  if (!adminConfigured()) return false;
  const session = await adminSession();
  return session.data.passwordHash === passwordHash(expectedPassword()).toString("hex");
}
export async function requireAdmin() {
  if (!await isAdmin()) throw new Error("Please sign in with the admin password first.");
}
export async function signInAdmin(password: string) {
  if (!adminConfigured()) return { ok: false as const, message: "Set ADMIN_PASSWORD (12+ characters) and ADMIN_SESSION_SECRET (32+ characters) on your hosting." };
  if (!passwordMatches(password, expectedPassword())) return { ok: false as const, message: "Incorrect password." };
  const session = await adminSession();
  await session.update({ passwordHash: passwordHash(expectedPassword()).toString("hex") });
  return { ok: true as const };
}
export async function signOutAdmin() {
  if (adminConfigured()) await (await adminSession()).clear();
  return { ok: true as const };
}