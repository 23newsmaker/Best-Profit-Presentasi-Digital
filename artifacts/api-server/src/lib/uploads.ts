import path from "node:path";

/** Folder foto upload. Default: <root repo>/uploads (aplikasi dijalankan dari artifacts/api-server). */
export const UPLOAD_DIR = process.env["UPLOAD_DIR"] ?? path.resolve(process.cwd(), "../../uploads");
