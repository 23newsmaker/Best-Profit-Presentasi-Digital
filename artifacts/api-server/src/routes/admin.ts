import { Router, type IRouter } from "express";
import express from "express";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { db, siteContentTable } from "@workspace/db";
import { contentKeys, defaults, mergeContent, schemas, type ContentKey } from "@workspace/content";
import { COOKIE, adminEnabled, checkPassword, cookieOptions, isAuthed, issueToken, loginAllowed, loginSucceeded, requireAdmin } from "../lib/auth";
import { UPLOAD_DIR } from "../lib/uploads";
import { logger } from "../lib/logger";

const router: IRouter = Router();

router.get("/admin/session", (req, res) => {
  res.set("Cache-Control", "no-store");
  res.json({ enabled: adminEnabled(), authed: isAuthed(req) });
});

router.post("/admin/login", (req, res) => {
  if (!adminEnabled()) { res.status(503).json({ error: "Admin belum dikonfigurasi di server" }); return; }
  const ip = req.ip ?? "unknown";
  if (!loginAllowed(ip)) { res.status(429).json({ error: "Terlalu banyak percobaan. Coba lagi 10 menit lagi." }); return; }
  const pw = typeof req.body?.password === "string" ? req.body.password : "";
  if (!checkPassword(pw)) { res.status(401).json({ error: "Password salah" }); return; }
  loginSucceeded(ip);
  res.cookie(COOKIE, issueToken(), cookieOptions);
  res.json({ ok: true });
});

router.post("/admin/logout", (_req, res) => {
  res.clearCookie(COOKIE, { path: cookieOptions.path });
  res.json({ ok: true });
});

const isKey = (k: string): k is ContentKey => (contentKeys as string[]).includes(k);

/** Isi yang sedang tampil (tersimpan + bawaan), untuk mengisi form admin. */
router.get("/admin/content", requireAdmin, async (_req, res) => {
  const rows = await db.select().from(siteContentTable);
  res.set("Cache-Control", "no-store");
  res.json({ content: mergeContent(Object.fromEntries(rows.map((r) => [r.key, r.value]))), saved: rows.map((r) => r.key) });
});

router.put("/admin/content/:key", requireAdmin, async (req, res) => {
  const key = String(req.params["key"] ?? "");
  if (!isKey(key)) { res.status(404).json({ error: "Bagian tidak dikenal" }); return; }
  const parsed = schemas[key].safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Isian tidak valid", issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })) });
    return;
  }
  await db
    .insert(siteContentTable)
    .values({ key, value: parsed.data })
    .onConflictDoUpdate({ target: siteContentTable.key, set: { value: parsed.data, updatedAt: new Date() } });
  logger.info({ key }, "Konten diperbarui oleh admin");
  res.json({ ok: true, value: parsed.data });
});

/** Kembalikan satu bagian ke isi bawaan. */
router.delete("/admin/content/:key", requireAdmin, async (req, res) => {
  const key = String(req.params["key"] ?? "");
  if (!isKey(key)) { res.status(404).json({ error: "Bagian tidak dikenal" }); return; }
  await db.delete(siteContentTable).where(eq(siteContentTable.key, key));
  logger.info({ key }, "Konten dikembalikan ke bawaan oleh admin");
  res.json({ ok: true, value: defaults[key] });
});

const MB = 1024 * 1024;
const KINDS: Array<{ ext: string; max: number; test: (b: Buffer) => boolean }> = [
  { ext: "jpg", max: 5 * MB, test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { ext: "png", max: 5 * MB, test: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { ext: "webp", max: 5 * MB, test: (b) => b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP" },
];

/** Upload gambar: body mentah image/jpeg|png|webp (maks 5 MB). Isi diperiksa dari byte awal, bukan dari header saja. */
router.post(
  "/admin/upload",
  requireAdmin,
  express.raw({ type: ["image/jpeg", "image/png", "image/webp"], limit: "5mb" }),
  async (req, res) => {
    const body = req.body as unknown;
    if (!Buffer.isBuffer(body) || body.length < 12) { res.status(400).json({ error: "Kirim file JPG, PNG, atau WebP (maks 5 MB)" }); return; }
    const kind = KINDS.find((k) => k.test(body));
    if (!kind) { res.status(400).json({ error: "Isi file bukan gambar JPG, PNG, atau WebP yang valid" }); return; }
    if (body.length > kind.max) { res.status(413).json({ error: `Ukuran maksimal ${kind.max / MB} MB` }); return; }
    await mkdir(UPLOAD_DIR, { recursive: true });
    const name = `${randomUUID()}.${kind.ext}`;
    await writeFile(path.join(UPLOAD_DIR, name), body);
    res.json({ src: `/api/uploads/${name}` });
  },
);

export default router;
