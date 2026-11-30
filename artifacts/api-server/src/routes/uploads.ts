import { Router, type IRouter } from "express";
import express from "express";
import { UPLOAD_DIR } from "../lib/uploads";

const router: IRouter = Router();

// Nama file acak, jadi aman di-cache lama. Tanpa index/dotfile.
router.use(
  "/uploads",
  express.static(UPLOAD_DIR, {
    index: false,
    dotfiles: "deny",
    immutable: true,
    maxAge: "30d",
    fallthrough: false,
    setHeaders: (res) => { res.setHeader("X-Content-Type-Options", "nosniff"); },
  }),
);

export default router;
