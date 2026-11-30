import { Router, type IRouter } from "express";
import { db, siteContentTable } from "@workspace/db";
import { mergeContent } from "@workspace/content";
import { logger } from "../lib/logger";

const router: IRouter = Router();

/** Isi presentasi untuk publik: data tersimpan digabung dengan bawaan. Bila DB gagal, kirim bawaan. */
router.get("/content", async (_req, res) => {
  res.set("Cache-Control", "no-cache");
  try {
    const rows = await db.select().from(siteContentTable);
    res.json(mergeContent(Object.fromEntries(rows.map((r) => [r.key, r.value]))));
  } catch (err) {
    logger.error({ err }, "Gagal membaca konten dari database; memakai bawaan");
    res.json(mergeContent({}));
  }
});

export default router;
