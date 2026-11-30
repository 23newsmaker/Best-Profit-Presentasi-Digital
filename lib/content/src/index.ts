// Sumber tunggal isi presentasi: skema validasi, data bawaan (seed), dan deskripsi form admin.
// Dipakai oleh frontend (render), API (validasi + seed), dan halaman admin (form).
import { z } from "zod";

const t = (max = 200) => z.string().trim().max(max);
const list = <T extends z.ZodTypeAny>(item: T, min: number, max: number) => z.array(item).min(min).max(max);

/** Path gambar yang diizinkan: aset bawaan (images/…) atau hasil upload (/api/uploads/…). */
const imageSrc = z.string().trim().regex(/^(images\/[\w.-]+|\/api\/uploads\/[\w.-]+)$/, "Path gambar tidak valid");
const image = z.object({ src: imageSrc, alt: t(160) });
/** Foto opsional (kosong = tampilan polos bawaan). */
const optionalImage = z.union([imageSrc, z.literal("")]).optional();

export const chapterIds = [
  "selamat-datang",
  "tentang-equity-tower",
  "produk",
  "cara-kerja",
  "kepercayaan",
  "tim-kami",
  "edukasi-risiko",
  "mari-bicara",
] as const;

export const schemas = {
  brand: z.object({
    office: t(60),
    legalName: t(80),
    headquarters: t(60),
    // Kosong = belum dikonfirmasi. Boleh diisi 08xx / 62xx / +62xx.
    whatsappNumber: t(24).regex(/^$|^[+\d\s().-]+$/, "Hanya angka, spasi, +, -, ( )"),
  }),
  messages: z.object({
    consult: t(400),
    share: t(400),
  }),
  chapters: z
    .array(z.object({ id: z.enum(chapterIds), no: t(4), title: t(60), kicker: t(60), titleA: t(80), titleB: t(80) }))
    .length(chapterIds.length)
    .refine((a) => a.every((c, i) => c.id === chapterIds[i]), "Urutan bab tidak boleh diubah"),
  hero: z.object({ eyebrow: t(60), titleA: t(40), titleB: t(40), intro: t(240) }),
  about: z.object({ lead: t(240), address: t(200).default("") }),
  products: z.object({
    tag: t(100),
    categories: list(z.object({ name: t(40), s: t(120), img: optionalImage }), 1, 8),
  }),
  howItWorks: z.object({
    steps: list(z.object({ t: t(50), s: t(120) }), 1, 8),
    closingA: t(80),
    closingB: t(80),
  }),
  trust: z.object({
    flow: list(z.object({ t: t(40), s: t(140) }), 1, 8).default([
      { t: "Kemendag RI", s: "Kementerian Perdagangan Republik Indonesia." },
      { t: "Bappebti", s: "Badan Pengawas Perdagangan Berjangka Komoditi." },
      { t: "Bursa & Kliring", s: "Bursa Berjangka Jakarta (BBJ) dan Kliring Berjangka Indonesia (KBI)." },
      { t: "PT Bestprofit Futures", s: "Pialang berjangka." },
      { t: "Nasabah", s: "Anda, yang memutuskan dengan tenang." },
    ]),
    flowImage: image.default({ src: "images/legalitas-skema.jpg", alt: "Skema legalitas: Kemendag RI, Bappebti, Bursa Berjangka Jakarta dan Kliring Berjangka Indonesia, PT Bestprofit Futures, nasabah" }),
    checklist: list(z.object({ t: t(80) }), 1, 8),
    faqTitle: t(60),
    faq: list(z.object({ q: t(140), a: t(500) }), 0, 10),
  }),
  people: z.object({
    tag: t(100),
    roles: list(z.object({ role: t(60), name: t(60), photo: t(40), img: optionalImage }), 1, 8),
  }),
  risk: z.object({
    lessons: list(z.object({ t: t(60), d: t(400) }), 1, 10),
    riskNote: t(800),
  }),
  closing: z.object({
    lead: t(160),
    steps: list(t(80), 1, 5),
    note: t(100),
  }),
  images: z.object({ hero: image, lounge: image, learn: image }),
} as const;

export type ContentKey = keyof typeof schemas;
export type Content = { [K in ContentKey]: z.infer<(typeof schemas)[K]> };
export const contentKeys = Object.keys(schemas) as ContentKey[];

export const defaults: Content = {
  brand: {
    office: "BPF Equity Tower",
    legalName: "PT Bestprofit Futures",
    headquarters: "Equity Tower",
    whatsappNumber: "",
  },
  messages: {
    consult:
      "Halo tim BPF Equity Tower, saya telah membaca presentasi digital dan ingin menjadwalkan sesi konsultasi untuk memahami produk serta risikonya.",
    share:
      "Halo, saya ingin berbagi presentasi singkat dari BPF Equity Tower tentang perdagangan berjangka, cara kerjanya, dan risikonya. Silakan dibuka di sini:\n{url}",
  },
  chapters: [
    { id: "selamat-datang", no: "01", title: "Selamat Datang", kicker: "Presentasi Prospek", titleA: "Kenali BPF", titleB: "Equity Tower" },
    { id: "tentang-equity-tower", no: "02", title: "Tentang Equity Tower", kicker: "Kantor pusat", titleA: "Tentang", titleB: "Equity Tower." },
    { id: "produk", no: "03", title: "Produk Kami", kicker: "Perdagangan berjangka", titleA: "Kenali kategorinya,", titleB: "sebelum produknya." },
    { id: "cara-kerja", no: "04", title: "Cara Kerja", kicker: "Mekanisme", titleA: "Empat langkah,", titleB: "tanpa terburu-buru." },
    { id: "kepercayaan", no: "05", title: "Kepercayaan & Kredibilitas", kicker: "Transparansi", titleA: "Percaya setelah", titleB: "memverifikasi." },
    { id: "tim-kami", no: "06", title: "Tim Kami", kicker: "Tim Equity Tower", titleA: "Orang di balik", titleB: "setiap percakapan." },
    { id: "edukasi-risiko", no: "07", title: "Edukasi & Kesadaran Risiko", kicker: "Edukasi", titleA: "Pahami risikonya", titleB: "lebih dulu." },
    { id: "mari-bicara", no: "08", title: "Mari Bicara", kicker: "Konsultasi", titleA: "Mari bicara,", titleB: "tanpa terburu-buru." },
  ],
  hero: {
    eyebrow: "Presentasi Prospek",
    titleA: "Kenali BPF",
    titleB: "Equity Tower",
    intro: "Kenali kami, pahami risikonya, lalu putuskan dengan tenang.",
  },
  about: {
    lead: "Equity Tower adalah kantor pusat PT Bestprofit Futures.",
    address: "Equity Tower Lt. 47, Kawasan Niaga Terpadu Sudirman (SCBD), Jl. Jend. Sudirman Kav. 52-53, Jakarta 12190",
  },
  products: {
    tag: "Contoh edukatif — bukan daftar produk resmi",
    categories: [
      { name: "Komoditas", s: "Logam, energi, dan lainnya." },
      { name: "Indeks", s: "Sekelompok saham sekaligus." },
      { name: "Mata uang", s: "Nilai tukar antarnegara." },
    ],
  },
  howItWorks: {
    steps: [
      { t: "Konsultasi awal", s: "Bicara dengan perwakilan." },
      { t: "Pahami dokumen", s: "Baca risiko sebelum memutuskan." },
      { t: "Buka akun", s: "Administrasi sesuai ketentuan." },
      { t: "Transaksi & pantau", s: "Untung dan rugi bisa terjadi." },
    ],
    closingA: "Untung dan rugi bisa terjadi",
    closingB: "ke dua arah.",
  },
  trust: {
    flow: [
      { t: "Kemendag RI", s: "Kementerian Perdagangan Republik Indonesia." },
      { t: "Bappebti", s: "Badan Pengawas Perdagangan Berjangka Komoditi." },
      { t: "Bursa & Kliring", s: "Bursa Berjangka Jakarta (BBJ) dan Kliring Berjangka Indonesia (KBI)." },
      { t: "PT Bestprofit Futures", s: "Pialang berjangka." },
      { t: "Nasabah", s: "Anda, yang memutuskan dengan tenang." },
    ],
    flowImage: { src: "images/legalitas-skema.jpg", alt: "Skema legalitas: Kemendag RI, Bappebti, Bursa Berjangka Jakarta dan Kliring Berjangka Indonesia, PT Bestprofit Futures, nasabah" },
    checklist: [
      { t: "Periksa legalitas secara mandiri" },
      { t: "Minta dokumen tertulis" },
      { t: "Waspadai janji hasil" },
      { t: "Pastikan identitas perwakilan" },
    ],
    faqTitle: "Ada pertanyaan?",
    faq: [
      { q: "Apakah keuntungan dijamin?", a: "Tidak. Transaksi berjangka mengandung risiko tinggi, termasuk kemungkinan kehilangan dana. Tidak ada pihak yang dapat menjamin hasil." },
      { q: "Produk apa saja yang tersedia?", a: "Daftar produk resmi sedang disiapkan dan akan ditampilkan setelah dikonfirmasi. Kategori di bab Produk Kami hanya bersifat edukatif." },
      { q: "Berapa biaya transaksinya?", a: "Informasi biaya akan dicantumkan sesuai dokumen resmi. Tanyakan langsung kepada perwakilan dan minta dokumennya." },
      { q: "Bagaimana memastikan legalitas perusahaan?", a: "Minta nomor izin dan cocokkan sendiri melalui situs resmi regulator. Jangan hanya mengandalkan tangkapan layar." },
    ],
  },
  people: {
    tag: "Placeholder — bukan susunan tim resmi",
    roles: [
      { role: "Perwakilan pemasaran", name: "Nama menyusul", photo: "Foto menyusul" },
      { role: "Konsultan edukasi", name: "Nama menyusul", photo: "Foto menyusul" },
      { role: "Layanan nasabah", name: "Nama menyusul", photo: "Foto menyusul" },
      { role: "Kepatuhan", name: "Nama menyusul", photo: "Foto menyusul" },
    ],
  },
  risk: {
    lessons: [
      { t: "Pengantar trading", d: "Trading adalah membeli dan menjual instrumen untuk mengambil manfaat dari pergerakan harga. Harga bisa bergerak ke arah mana saja." },
      { t: "Istilah dasar", d: "Posisi beli (long), posisi jual (short), margin, lot, dan spread. Pahami setiap istilah sebelum bertransaksi." },
      { t: "Pergerakan pasar", d: "Harga dipengaruhi data ekonomi, kebijakan, peristiwa global, dan sentimen. Tidak ada yang dapat memprediksi dengan pasti." },
      { t: "Manajemen risiko", d: "Gunakan dana yang siap Anda tanggung risikonya, tentukan batas kerugian, dan hindari keputusan karena emosi." },
      { t: "Sebelum memulai", d: "Baca dokumen risiko, ajukan pertanyaan, dan jangan pernah merasa terburu-buru oleh siapa pun." },
    ],
    riskNote:
      "Perdagangan berjangka mengandung risiko tinggi dan dapat mengakibatkan kerugian sebagian atau seluruh dana. Materi ini bersifat edukatif dan bukan ajakan atau jaminan hasil.",
  },
  closing: {
    lead: "Tidak ada keputusan yang perlu diambil hari ini.",
    steps: ["Hubungi perwakilan Anda", "Jadwalkan konsultasi", "Pelajari dokumen resmi"],
    note: "Kontak resmi menunggu verifikasi",
  },
  images: {
    hero: { src: "images/hero-tower.jpg", alt: "Ilustrasi gedung perkantoran saat senja" },
    lounge: { src: "images/lounge.jpg", alt: "Ilustrasi ruang pertemuan kantor" },
    learn: { src: "images/learn.jpg", alt: "Ilustrasi buku catatan belajar di meja" },
  },
};

/** Gabungkan data tersimpan dengan bawaan; bagian yang gagal validasi jatuh ke bawaan. */
export function mergeContent(stored: Partial<Record<string, unknown>>): Content {
  const out = { ...defaults } as Record<string, unknown>;
  for (const key of contentKeys) {
    const v = stored[key];
    if (v === undefined) continue;
    const parsed = schemas[key].safeParse(v);
    if (parsed.success) out[key] = parsed.data;
  }
  return out as Content;
}

/* ---------- Deskripsi form admin ---------- */

export type Field =
  | { kind: "text" | "textarea" | "phone" | "image"; key: string; label: string; hint?: string }
  | { kind: "object"; key: string; label: string; fields: Field[] }
  | { kind: "list"; key: string; label: string; itemLabel: string; item: Field; min: number; max: number; fixed?: boolean };

export interface AdminSection {
  key: ContentKey;
  label: string;
  group: string;
  hint?: string;
  fields: Field[];
}

const imageField = (key: string, label: string): Field => ({
  kind: "object",
  key,
  label,
  fields: [
    { kind: "image", key: "src", label: "Foto" },
    { kind: "text", key: "alt", label: "Deskripsi foto (alt text)" },
  ],
});

export const adminSections: AdminSection[] = [
  {
    key: "brand",
    label: "Identitas & WhatsApp",
    group: "Umum",
    hint: "Nomor WhatsApp resmi mengaktifkan semua tombol Konsultasi. Kosongkan jika belum dikonfirmasi.",
    fields: [
      { kind: "text", key: "office", label: "Nama kantor" },
      { kind: "text", key: "legalName", label: "Nama perusahaan" },
      { kind: "text", key: "headquarters", label: "Kantor pusat" },
      { kind: "phone", key: "whatsappNumber", label: "Nomor WhatsApp resmi", hint: "Contoh: 0812xxxxxxx atau 62812xxxxxxx" },
    ],
  },
  {
    key: "messages",
    label: "Pesan WhatsApp",
    group: "Umum",
    fields: [
      { kind: "textarea", key: "consult", label: "Pesan otomatis saat konsultasi" },
      { kind: "textarea", key: "share", label: "Pesan saat membagikan", hint: "Tulis {url} di tempat link presentasi disisipkan." },
    ],
  },
  {
    key: "chapters",
    label: "Judul bab & menu",
    group: "Umum",
    hint: "Judul besar tiap bab (dua baris) dan nama bab di menu. Urutan bab tetap.",
    fields: [
      {
        kind: "list", key: "", label: "Bab", itemLabel: "Bab", min: 8, max: 8, fixed: true,
        item: {
          kind: "object", key: "", label: "Bab",
          fields: [
            { kind: "text", key: "title", label: "Nama di menu" },
            { kind: "text", key: "kicker", label: "Label kecil" },
            { kind: "text", key: "titleA", label: "Judul baris 1" },
            { kind: "text", key: "titleB", label: "Judul baris 2 (miring, berwarna)" },
          ],
        },
      },
    ],
  },
  {
    key: "hero",
    label: "01 · Selamat Datang",
    group: "Bab",
    hint: "Untuk mengganti foto gedung di bab ini, buka menu \"Foto\" (grup Media, paling bawah di menu kiri).",
    fields: [
      { kind: "text", key: "eyebrow", label: "Label atas" },
      { kind: "text", key: "titleA", label: "Judul baris 1" },
      { kind: "text", key: "titleB", label: "Judul baris 2 (miring, berwarna)" },
      { kind: "textarea", key: "intro", label: "Kalimat pembuka" },
    ],
  },
  {
    key: "about",
    label: "02 · Tentang Equity Tower",
    group: "Bab",
    hint: "Untuk mengganti foto kantor di bab ini, buka menu \"Foto\" (grup Media, paling bawah di menu kiri).",
    fields: [
      { kind: "textarea", key: "lead", label: "Kalimat utama" },
      { kind: "textarea", key: "address", label: "Alamat kantor pusat", hint: "Tampil di bawah kalimat utama. Kosongkan untuk menyembunyikan." },
    ],
  },
  {
    key: "products",
    label: "03 · Produk",
    group: "Bab",
    fields: [
      { kind: "text", key: "tag", label: "Label peringatan" },
      {
        kind: "list", key: "categories", label: "Kartu kategori", itemLabel: "Kartu", min: 1, max: 8,
        item: { kind: "object", key: "", label: "Kartu", fields: [{ kind: "text", key: "name", label: "Nama" }, { kind: "text", key: "s", label: "Penjelasan singkat" }, { kind: "image", key: "img", label: "Foto latar kartu (opsional)" }] },
      },
    ],
  },
  {
    key: "howItWorks",
    label: "04 · Cara Kerja",
    group: "Bab",
    fields: [
      {
        kind: "list", key: "steps", label: "Langkah", itemLabel: "Langkah", min: 1, max: 8,
        item: { kind: "object", key: "", label: "Langkah", fields: [{ kind: "text", key: "t", label: "Judul" }, { kind: "text", key: "s", label: "Keterangan singkat" }] },
      },
      { kind: "text", key: "closingA", label: "Kalimat penutup (bagian biasa)" },
      { kind: "text", key: "closingB", label: "Kalimat penutup (bagian miring, berwarna)" },
    ],
  },
  {
    key: "trust",
    label: "05 · Kepercayaan",
    group: "Bab",
    fields: [
      {
        kind: "list", key: "flow", label: "Alur pengawasan (tahap saat di-scroll)", itemLabel: "Tahap", min: 1, max: 8,
        item: { kind: "object", key: "", label: "Tahap", fields: [{ kind: "text", key: "t", label: "Judul (huruf besar)" }, { kind: "text", key: "s", label: "Keterangan singkat" }] },
      },
      imageField("flowImage", "Gambar skema lengkap (dibuka lewat tombol \"Lihat skema lengkap\")"),
      {
        kind: "list", key: "checklist", label: "Poin kepercayaan", itemLabel: "Poin", min: 1, max: 8,
        item: { kind: "object", key: "", label: "Poin", fields: [{ kind: "text", key: "t", label: "Judul" }] },
      },
      { kind: "text", key: "faqTitle", label: "Judul pertanyaan" },
      {
        kind: "list", key: "faq", label: "Pertanyaan & jawaban", itemLabel: "Pertanyaan", min: 0, max: 10,
        item: { kind: "object", key: "", label: "Pertanyaan", fields: [{ kind: "text", key: "q", label: "Pertanyaan" }, { kind: "textarea", key: "a", label: "Jawaban" }] },
      },
    ],
  },
  {
    key: "people",
    label: "06 · Tim",
    group: "Bab",
    fields: [
      { kind: "text", key: "tag", label: "Label (kosongkan jika sudah data resmi)" },
      {
        kind: "list", key: "roles", label: "Anggota tim", itemLabel: "Anggota", min: 1, max: 8,
        item: {
          kind: "object", key: "", label: "Anggota",
          fields: [
            { kind: "text", key: "role", label: "Jabatan" },
            { kind: "text", key: "name", label: "Nama" },
            { kind: "image", key: "img", label: "Foto (opsional, rasio 4:5)" },
            { kind: "text", key: "photo", label: "Teks di kotak foto (tampil jika belum ada foto)" },
          ],
        },
      },
    ],
  },
  {
    key: "risk",
    label: "07 · Edukasi & Risiko",
    group: "Bab",
    fields: [
      {
        kind: "list", key: "lessons", label: "Materi", itemLabel: "Materi", min: 1, max: 10,
        item: { kind: "object", key: "", label: "Materi", fields: [{ kind: "text", key: "t", label: "Judul" }, { kind: "textarea", key: "d", label: "Penjelasan" }] },
      },
      { kind: "textarea", key: "riskNote", label: "Peringatan risiko (tampil juga di footer)", hint: "Teks wajib untuk produk keuangan — ubah hanya sesuai arahan compliance." },
    ],
  },
  {
    key: "closing",
    label: "08 · Mari Bicara",
    group: "Bab",
    fields: [
      { kind: "text", key: "lead", label: "Kalimat" },
      { kind: "list", key: "steps", label: "Langkah", itemLabel: "Langkah", min: 1, max: 5, item: { kind: "text", key: "", label: "Langkah" } },
      { kind: "text", key: "note", label: "Label saat nomor WhatsApp kosong" },
    ],
  },
  {
    key: "images",
    label: "Foto",
    group: "Media",
    hint: "Unggah JPG, PNG, atau WebP (maks 5 MB). Foto bawaan hanya ilustrasi — ganti dengan foto resmi.",
    fields: [imageField("hero", "Foto bab 01 (hero)"), imageField("lounge", "Foto bab 02 (Equity Tower)"), imageField("learn", "Foto bab 07 (edukasi)")],
  },
];
