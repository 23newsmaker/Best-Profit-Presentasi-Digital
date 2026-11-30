import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { NextFunction, Request, Response } from "express";

export const COOKIE = "bp_admin";
const SESSION_MS = 12 * 60 * 60 * 1000;

const secret = () => process.env["SESSION_SECRET"] ?? "";
const password = () => process.env["ADMIN_PASSWORD"] ?? "";

/** Admin hanya aktif bila password dan secret diatur (secret minimal 32 karakter). */
export const adminEnabled = () => password().length >= 8 && secret().length >= 32;

const sha = (s: string) => createHash("sha256").update(s).digest();
const sign = (payload: string) => createHmac("sha256", secret()).update(payload).digest("base64url");

export function checkPassword(input: string): boolean {
  return adminEnabled() && timingSafeEqual(sha(input), sha(password()));
}

export function issueToken(): string {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + SESSION_MS })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

function validToken(token: string | undefined): boolean {
  if (!token || !adminEnabled()) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  const expected = sign(payload);
  if (sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return false;
  try {
    const { exp } = JSON.parse(Buffer.from(payload, "base64url").toString()) as { exp: number };
    return typeof exp === "number" && exp > Date.now();
  } catch {
    return false;
  }
}

export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env["NODE_ENV"] === "production",
  maxAge: SESSION_MS,
  path: "/api",
};

export function isAuthed(req: Request): boolean {
  return validToken(req.cookies?.[COOKIE]);
}

/** Wajib login; untuk metode yang mengubah data juga wajib header X-Requested-With (anti-CSRF tambahan). */
export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!adminEnabled()) { res.status(503).json({ error: "Admin belum dikonfigurasi di server" }); return; }
  if (!isAuthed(req)) { res.status(401).json({ error: "Perlu login" }); return; }
  if (req.method !== "GET" && req.get("x-requested-with") !== "bp-admin") { res.status(403).json({ error: "Permintaan ditolak" }); return; }
  next();
}

const attempts = new Map<string, { n: number; reset: number }>();
/** Maks. 5 percobaan login per 10 menit per IP. */
export function loginAllowed(ip: string): boolean {
  const now = Date.now();
  const a = attempts.get(ip);
  if (!a || a.reset < now) { attempts.set(ip, { n: 1, reset: now + 10 * 60 * 1000 }); return true; }
  a.n += 1;
  return a.n <= 5;
}
export const loginSucceeded = (ip: string) => attempts.delete(ip);
