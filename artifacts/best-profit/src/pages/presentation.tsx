import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Menu, X, MessageCircle, Share2, Plus, Minus, ImageIcon, ShieldCheck } from "lucide-react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  brand, chapters, images, hero, about, products, howItWorks, trust, people, lessons, riskNote, shareMessage, consultMessage,
} from "@/content/presentation";

function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("in"); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}

function Tag({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${dark ? "border-[#c9a45c]/50 text-[#e4c98f] bg-[#0f1a33]/60 backdrop-blur" : "border-[#b08a3e]/40 text-[#8a6a2a] bg-[#f6efe1]"}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />{children}
    </span>
  );
}

function ChapterHead({ no, title, kicker, dark = false }: { no: string; title: ReactNode; kicker: string; dark?: boolean }) {
  return (
    <Reveal>
      <div className={`flex items-baseline gap-4 text-xs font-semibold uppercase tracking-[0.25em] ${dark ? "text-[#c9a45c]" : "text-[#9a7633]"}`}>
        <span className="font-display text-base normal-case tracking-normal">Bab {no}</span>
        <span className="h-px flex-1 max-w-24 bg-current opacity-50" />
        <span>{kicker}</span>
      </div>
      <h2 className={`font-display mt-5 text-[2.5rem] leading-[1.02] sm:text-6xl lg:text-7xl font-light tracking-tight ${dark ? "text-[#f6f1e7]" : "text-[#13203d]"}`}>{title}</h2>
    </Reveal>
  );
}

function Photo({ src, alt, className = "", label = "Foto ilustrasi — ganti dengan foto resmi" }: { src: string; alt: string; className?: string; label?: string }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  // Parallax halus: foto bergeser lebih lambat dari halaman saat digulir.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-7%", "7%"]);
  return (
    <figure ref={ref} className={`${className.includes("absolute") ? "" : "relative"} overflow-hidden bg-[#13203d] ${className}`}>
      <motion.img src={src} alt={alt} loading="lazy" className="h-full w-full object-cover" style={reduce ? undefined : { y, scale: 1.16 }} />
      <figcaption className="absolute left-3 top-3"><Tag dark>{label}</Tag></figcaption>
    </figure>
  );
}

/** Langkah berurutan; di HP garis emas di sisi kiri "tergambar" mengikuti scroll. */
function StepsTimeline({ steps }: { steps: readonly { t: string; s: string }[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  return (
    <ol ref={ref} className="relative mt-16 grid gap-0 pl-7 sm:grid-cols-2 sm:pl-0 lg:grid-cols-4">
      <span aria-hidden className="absolute bottom-0 left-0 top-0 w-px bg-[#9a7633]/20 sm:hidden" />
      <motion.span aria-hidden className="absolute bottom-0 left-0 top-0 w-px origin-top bg-[#9a7633] sm:hidden" style={{ scaleY: reduce ? 1 : scrollYProgress }} />
      {steps.map((s, i) => (
        <Reveal key={s.t} delay={i * 90}>
          <li className="list-none border-t border-[#9a7633]/50 py-7 sm:pr-8">
            <span className="font-display text-5xl font-light text-[#9a7633]">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="mt-4 text-lg font-semibold">{s.t}</h3>
            <p className="mt-2 text-base text-[#4a5368]">{s.s}</p>
          </li>
        </Reveal>
      ))}
    </ol>
  );
}

/** Bagian "terkunci": scroll vertikal menggeser kartu ke samping (seperti presentasi di video). */
function PinnedCards({ head, items }: { head: ReactNode; items: readonly { name: string; s: string }[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [dist, setDist] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    const measure = () => { const t = track.current; if (t) setDist(Math.max(0, t.scrollWidth - window.innerWidth)); };
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    window.addEventListener("resize", measure);
    return () => { ro.disconnect(); window.removeEventListener("resize", measure); };
  }, []);
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -dist]);
  return (
    <div ref={wrap} style={reduce ? undefined : { height: `calc(100dvh + ${dist}px)` }}>
      <div className={reduce ? "py-24" : "sticky top-0 flex h-[100dvh] flex-col justify-center overflow-hidden pt-16"}>
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">{head}</div>
        <div className={reduce ? "no-scrollbar mt-10 overflow-x-auto" : "mt-10"}>
          <motion.div ref={track} style={reduce ? undefined : { x }} className="flex w-max gap-4 px-5 sm:px-8">
            {items.map((p, i) => (
              <div key={p.name} className="flex min-h-[15rem] w-[78vw] shrink-0 flex-col justify-between border border-white/15 bg-white/[0.03] p-7 sm:min-h-[20rem] sm:w-[28rem]" data-testid={`text-category-${i}`}>
                <span className="font-display text-sm text-[#c9a45c]">{String(i + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}</span>
                <div>
                  <span className="font-display block text-4xl font-light sm:text-5xl">{p.name}</span>
                  <p className="mt-4 text-base text-white/70">{p.s}</p>
                </div>
              </div>
            ))}
          </motion.div>
        </div>
        {!reduce && (
          <div className="mx-5 mt-8 h-px bg-white/15 sm:mx-8" aria-hidden>
            <motion.div className="h-full origin-left bg-[#c9a45c]" style={{ scaleX: scrollYProgress }} />
          </div>
        )}
      </div>
    </div>
  );
}

/** Kartu tim muncul satu per satu (naik + membesar) mengikuti scroll, dengan layar terkunci. */
function PopCard({ role, i, n, progress, reduce }: { role: string; i: number; n: number; progress: MotionValue<number>; reduce: boolean }) {
  const start = 0.05 + (i * 0.7) / n;
  const end = start + 0.7 / n;
  const y = useTransform(progress, [start, end], [70, 0]);
  const opacity = useTransform(progress, [start, end], [0, 1]);
  const scale = useTransform(progress, [start, end], [0.85, 1]);
  return (
    <motion.div style={reduce ? undefined : { y, opacity, scale }} data-testid={`placeholder-person-${i + 1}`}>
      <div className="relative flex aspect-[4/5] items-center justify-center overflow-hidden bg-[#13203d]">
        <ImageIcon className="h-8 w-8 text-[#c9a45c]/50" aria-hidden />
        <span className="absolute bottom-3 left-3 text-[10px] uppercase tracking-[0.18em] text-white/50">Foto menyusul</span>
      </div>
      <p className="mt-3 text-[10px] uppercase tracking-[0.16em] text-[#9a7633] sm:text-[11px]">{role}</p>
      <p className="font-display mt-0.5 text-lg sm:text-xl">Nama menyusul</p>
    </motion.div>
  );
}

function TeamReveal({ head, roles }: { head: ReactNode; roles: readonly { id: number; role: string }[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const reduce = !!useReducedMotion();
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  return (
    <div ref={wrap} style={reduce ? undefined : { height: "260dvh" }}>
      <div className={reduce ? "mx-auto max-w-7xl px-5 py-24 sm:px-8" : "sticky top-0 mx-auto flex h-[100dvh] max-w-7xl flex-col justify-center overflow-hidden px-5 pt-16 sm:px-8"}>
        {head}
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-5 sm:mt-12 sm:gap-x-5 lg:grid-cols-4">
          {roles.map((r, i) => <PopCard key={r.id} role={r.role} i={i} n={roles.length} progress={scrollYProgress} reduce={reduce} />)}
        </div>
      </div>
    </div>
  );
}

/** Langkah muncul satu per satu mengikuti scroll, layar terkunci; kalimat penutup muncul terakhir. */
function StepPop({ step, i, n, progress, reduce }: { step: { t: string; s: string }; i: number; n: number; progress: MotionValue<number>; reduce: boolean }) {
  const start = 0.05 + (i * 0.65) / n;
  const end = start + 0.65 / n;
  const y = useTransform(progress, [start, end], [60, 0]);
  const opacity = useTransform(progress, [start, end], [0, 1]);
  return (
    <motion.li style={reduce ? undefined : { y, opacity }} className="list-none border-t border-[#9a7633]/50 py-4 sm:py-7 sm:pr-8">
      <span className="font-display text-4xl font-light text-[#9a7633] sm:text-5xl">{String(i + 1).padStart(2, "0")}</span>
      <h3 className="mt-2 text-lg font-semibold sm:mt-4">{step.t}</h3>
      <p className="mt-1 text-base text-[#4a5368]">{step.s}</p>
    </motion.li>
  );
}

function StepsReveal({ head, steps, closing }: { head: ReactNode; steps: readonly { t: string; s: string }[]; closing: ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const reduce = !!useReducedMotion();
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  const cOpacity = useTransform(scrollYProgress, [0.75, 0.92], [0, 1]);
  const cY = useTransform(scrollYProgress, [0.75, 0.92], [40, 0]);
  return (
    <div ref={wrap} style={reduce ? undefined : { height: "300dvh" }}>
      <div className={reduce ? "mx-auto max-w-7xl px-5 py-24 sm:px-8" : "sticky top-0 mx-auto flex h-[100dvh] max-w-7xl flex-col justify-center overflow-hidden px-5 pt-16 sm:px-8"}>
        {head}
        <ol className="mt-6 grid gap-0 sm:mt-12 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((st, i) => <StepPop key={st.t} step={st} i={i} n={steps.length} progress={scrollYProgress} reduce={reduce} />)}
        </ol>
        <motion.div style={reduce ? undefined : { opacity: cOpacity, y: cY }} className="mt-6 sm:mt-10">{closing}</motion.div>
      </div>
    </div>
  );
}

/** Poin kepercayaan muncul satu per satu mengikuti scroll, layar terkunci. */
function TrustPop({ title, i, n, progress, reduce }: { title: string; i: number; n: number; progress: MotionValue<number>; reduce: boolean }) {
  const start = 0.05 + (i * 0.7) / n;
  const end = start + 0.7 / n;
  const y = useTransform(progress, [start, end], [60, 0]);
  const opacity = useTransform(progress, [start, end], [0, 1]);
  const scale = useTransform(progress, [start, end], [0.9, 1]);
  return (
    <motion.li style={reduce ? undefined : { y, opacity, scale }} className="list-none border-t-2 border-[#c9a45c] pt-5">
      <ShieldCheck className="h-7 w-7 text-[#9a7633]" aria-hidden />
      <h3 className="font-display mt-4 text-xl font-light leading-tight sm:text-2xl">{title}</h3>
    </motion.li>
  );
}

function TrustReveal({ head, items, foot }: { head: ReactNode; items: readonly { t: string }[]; foot: ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const reduce = !!useReducedMotion();
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  const fOpacity = useTransform(scrollYProgress, [0.78, 0.95], [0, 1]);
  return (
    <div ref={wrap} style={reduce ? undefined : { height: "280dvh" }}>
      <div className={reduce ? "mx-auto max-w-7xl px-5 pt-24 sm:px-8" : "sticky top-0 mx-auto flex h-[100dvh] max-w-7xl flex-col justify-center overflow-hidden px-5 pt-16 sm:px-8"}>
        {head}
        <ul className="mt-8 grid grid-cols-2 gap-x-5 gap-y-8 sm:mt-12 lg:grid-cols-4">
          {items.map((c, i) => <TrustPop key={c.t} title={c.t} i={i} n={items.length} progress={scrollYProgress} reduce={reduce} />)}
        </ul>
        <motion.div style={reduce ? undefined : { opacity: fOpacity }} className="mt-8 sm:mt-12">{foot}</motion.div>
      </div>
    </div>
  );
}

/** Penutup: kalimat, tiga langkah, lalu tombol muncul berurutan mengikuti scroll, layar terkunci. */
function ClosingReveal({ head, lead, steps, actions, note }: { head: ReactNode; lead: ReactNode; steps: readonly string[]; actions: ReactNode; note?: ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const reduce = !!useReducedMotion();
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  const leadO = useTransform(scrollYProgress, [0.05, 0.2], [0, 1]);
  const leadY = useTransform(scrollYProgress, [0.05, 0.2], [30, 0]);
  const actO = useTransform(scrollYProgress, [0.7, 0.9], [0, 1]);
  const actY = useTransform(scrollYProgress, [0.7, 0.9], [40, 0]);
  return (
    <div ref={wrap} style={reduce ? undefined : { height: "260dvh" }}>
      <div className={reduce ? "mx-auto max-w-7xl px-5 py-24 sm:px-8" : "sticky top-0 mx-auto flex h-[100dvh] max-w-7xl flex-col justify-center overflow-hidden px-5 pt-16 sm:px-8"}>
        {head}
        <motion.div style={reduce ? undefined : { opacity: leadO, y: leadY }}>{lead}</motion.div>
        <ol className="mt-6 grid gap-5 sm:mt-10 sm:grid-cols-3 sm:gap-6">
          {steps.map((st, i) => <ClosingStep key={st} text={st} i={i} n={steps.length} progress={scrollYProgress} reduce={reduce} />)}
        </ol>
        <motion.div style={reduce ? undefined : { opacity: actO, y: actY }} className="mt-8 sm:mt-12">{actions}{note}</motion.div>
      </div>
    </div>
  );
}

function ClosingStep({ text, i, n, progress, reduce }: { text: string; i: number; n: number; progress: MotionValue<number>; reduce: boolean }) {
  const start = 0.22 + (i * 0.45) / n;
  const end = start + 0.45 / n;
  const y = useTransform(progress, [start, end], [50, 0]);
  const opacity = useTransform(progress, [start, end], [0, 1]);
  return (
    <motion.li style={reduce ? undefined : { y, opacity }} className="list-none border-t-2 border-[#c9a45c] pt-3">
      <span className="font-display text-3xl text-[#9a7633]">{i + 1}</span><p className="mt-1 text-lg">{text}</p>
    </motion.li>
  );
}

/** Transisi warna lembut di tepi atas bab: memudar dari warna bab sebelumnya. */
function Fade({ from }: { from: string }) {
  return <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-24" style={{ background: `linear-gradient(to bottom, ${from}, transparent)` }} />;
}

function NextChapter({ id, label, onGo, dark = false }: { id: string; label: string; onGo: (id: string) => void; dark?: boolean }) {
  return (
    <button onClick={() => onGo(id)} className={`mt-16 inline-flex min-h-11 items-center gap-2 text-sm font-semibold ${dark ? "text-[#e4c98f]" : "text-[#9a7633]"} hover:underline underline-offset-4`} data-testid={`button-next-${id}`}>
      Lanjut: {label}<ArrowDown className="h-4 w-4" />
    </button>
  );
}

/** Format nomor resmi yang dikonfirmasi ke bentuk wa.me (digit saja, awalan 62). */
function formatWa(n: string | null): string | null {
  if (!n || !/^[+\d\s().-]+$/.test(n)) return null;
  let d = n.replace(/\D/g, "");
  if (d.startsWith("0")) d = "62" + d.slice(1);
  return /^62[1-9]\d{7,12}$/.test(d) ? d : null;
}

export default function Presentation() {
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const [menu, setMenu] = useState(false);
  const [contact, setContact] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [openLesson, setOpenLesson] = useState<number | null>(null);
  const pendingScroll = useRef<string | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      setProgress(h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight));
      let idx = 0;
      chapters.forEach((c, i) => {
        const el = document.getElementById(c.id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) idx = i;
      });
      setActive(idx);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });

  const go = (id: string) => {
    if (menu) { pendingScroll.current = id; setMenu(false); return; }
    scrollTo(id);
  };
  const share = () => {
    const url = window.location.origin + import.meta.env.BASE_URL;
    window.open(`https://wa.me/?text=${encodeURIComponent(shareMessage(url))}`, "_blank", "noopener,noreferrer");
  };
  // Satu-satunya aksi kontak: semua CTA memanggil fungsi ini.
  const consult = () => {
    const wa = formatWa(brand.whatsappNumber);
    if (wa) { window.open(`https://wa.me/${wa}?text=${encodeURIComponent(consultMessage)}`, "_blank", "noopener,noreferrer"); return; }
    if (menu) { setMenu(false); setTimeout(() => setContact(true), 0); return; }
    setContact(true);
  };
  const ctaLabel = "Jadwalkan konsultasi";
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 900], [0, 140]);
  const scrolled = progress > 0.02;
  const cur = chapters[active];
  const next = (i: number) => chapters[i + 1];

  return (
    <div className="grain min-h-[100dvh] bg-[#f6f1e7] text-[#13203d]">
      <a href="#selamat-datang" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:bg-[#f6f1e7] focus:px-4 focus:py-2">Lewati ke konten</a>

      <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${scrolled ? "bg-[#0f1a33]/92 backdrop-blur-md" : "bg-transparent"}`}>
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
          <button onClick={() => go("selamat-datang")} className="flex items-center gap-3 min-h-11" data-testid="link-home" aria-label="Kembali ke awal">
            <span className="flex h-9 items-center rounded-sm bg-[#f6f1e7] px-2"><img src={brand.logo} alt="Logo Best Profit (sumber)" className="h-6 w-auto" /></span>
            <span className="hidden sm:block text-[11px] uppercase tracking-[0.22em] text-[#f6f1e7]/70">{brand.office}</span>
          </button>
          <div className="flex items-center gap-1 text-[#f6f1e7]">
            <span className="mr-3 hidden md:flex items-baseline gap-2 text-xs tracking-wide" aria-live="polite">
              <span className="font-display text-[#c9a45c]">{cur.no}</span><span className="text-[#f6f1e7]/80">{cur.title}</span>
            </span>
            <button onClick={consult} className="mr-1 flex h-9 items-center gap-1.5 rounded-full bg-[#c9a45c] px-3.5 text-xs font-semibold text-[#0f1a33]" data-testid="button-header-whatsapp"><MessageCircle className="h-4 w-4" />Konsultasi</button>
            <button onClick={share} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10" aria-label="Bagikan presentasi via WhatsApp" data-testid="button-share-header"><Share2 className="h-5 w-5" /></button>
            <button ref={menuButton} onClick={() => setMenu(true)} className="flex h-11 items-center gap-2 rounded-full px-3 hover:bg-white/10" aria-label="Buka daftar bab" aria-expanded={menu} aria-haspopup="dialog" data-testid="button-menu">
              <span className="hidden sm:inline text-xs uppercase tracking-[0.2em]">Bab</span><Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div className="h-[2px] bg-white/10" role="progressbar" aria-label="Kemajuan presentasi" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full origin-left bg-[#c9a45c]" style={{ transform: `scaleX(${progress})` }} />
        </div>
      </header>

      <nav aria-label="Navigasi bab" className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 lg:block">
        <ul className="flex flex-col gap-1">
          {chapters.map((c, i) => (
            <li key={c.id}>
              <button onClick={() => go(c.id)} className="group flex h-8 items-center justify-end gap-3" aria-label={`Bab ${c.no}: ${c.title}`} aria-current={i === active ? "step" : undefined} data-testid={`button-rail-${c.id}`}>
                <span className="rounded bg-[#0f1a33] px-2 py-1 text-[11px] text-[#f6f1e7] opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">{c.title}</span>
                <span className={`block h-px transition-all duration-500 ${i === active ? "w-8 bg-[#c9a45c]" : "w-4 bg-[#8b93a7]"}`} />
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* Menu bab: Radix Dialog untuk focus trap, Escape, dan pengembalian fokus */}
      <DialogPrimitive.Root open={menu} onOpenChange={setMenu}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Content
            onCloseAutoFocus={(e) => {
              e.preventDefault();
              menuButton.current?.focus({ preventScroll: true });
              const id = pendingScroll.current;
              if (id) { pendingScroll.current = null; scrollTo(id); }
            }}
            className="fixed inset-0 z-[70] overflow-y-auto bg-[#0f1a33] text-[#f6f1e7] data-[state=open]:animate-in data-[state=open]:fade-in-0 duration-300 focus:outline-none"
          >
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
              <DialogPrimitive.Title className="text-[11px] uppercase tracking-[0.25em] text-[#c9a45c]">Daftar Bab</DialogPrimitive.Title>
              <DialogPrimitive.Description className="sr-only">Pilih bab untuk langsung menuju bagian tersebut.</DialogPrimitive.Description>
              <DialogPrimitive.Close className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10" aria-label="Tutup daftar bab" data-testid="button-menu-close"><X className="h-6 w-6" /></DialogPrimitive.Close>
            </div>
            <ol className="mx-auto max-w-7xl px-5 pb-10 sm:px-8">
              {chapters.map((c, i) => (
                <li key={c.id} className="border-b border-white/10">
                  <button onClick={() => go(c.id)} aria-current={i === active ? "step" : undefined} className="flex w-full items-baseline gap-5 py-4 text-left min-h-14" data-testid={`link-chapter-${c.id}`}>
                    <span className={`font-display text-sm ${i === active ? "text-[#c9a45c]" : "text-white/40"}`}>{c.no}</span>
                    <span className={`font-display text-[1.75rem] leading-tight sm:text-5xl font-light ${i === active ? "text-[#f6f1e7]" : "text-white/70"}`}>{c.title}</span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="mx-auto flex max-w-7xl flex-wrap gap-3 px-5 pb-12 sm:px-8">
              <button onClick={consult} className="flex min-h-12 items-center gap-2 rounded-full bg-[#c9a45c] px-6 font-semibold text-[#0f1a33]" data-testid="button-menu-contact"><MessageCircle className="h-5 w-5" />{ctaLabel}</button>
              <button onClick={share} className="flex min-h-12 items-center gap-2 rounded-full border border-white/25 px-6" data-testid="button-menu-share"><Share2 className="h-5 w-5" />Bagikan presentasi</button>
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>

      <main>
        {/* 01 Selamat Datang */}
        <section id="selamat-datang" className="snap relative flex min-h-[100dvh] items-end overflow-hidden bg-[#0f1a33] text-[#f6f1e7]">
          <motion.div className="absolute inset-x-0 -top-[8%] bottom-0" style={reduceMotion ? undefined : { y: heroY }}>
            <img src={images.hero.src} alt={images.hero.alt} className="kenburns h-full w-full object-cover" />
          </motion.div>
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,26,51,.55)_0%,rgba(15,26,51,.2)_35%,rgba(15,26,51,.92)_85%)]" />
          <div className="absolute right-5 top-24 sm:right-8"><Tag dark>Foto ilustrasi</Tag></div>
          <div className="relative mx-auto w-full max-w-7xl px-5 pb-14 pt-32 sm:px-8 sm:pb-20">
            <Reveal><p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#c9a45c]">Bab 01 · {hero.eyebrow}</p></Reveal>
            <Reveal delay={120}><h1 className="font-display mt-5 text-[3.2rem] leading-[0.95] sm:text-8xl lg:text-[8.5rem] font-light tracking-tight">Kenali BPF<br /><em className="text-[#e4c98f]">Equity Tower</em></h1></Reveal>
            <Reveal delay={240}><p className="mt-7 max-w-xl text-base sm:text-lg leading-relaxed text-[#f6f1e7]/85">{hero.intro}</p></Reveal>
            <div className="mt-14 flex items-center gap-4 text-[11px] uppercase tracking-[0.2em] text-white/55"><span>8 bab</span><span className="h-px w-10 bg-white/30" /><span>± 2 menit</span></div>
          </div>
          <div className="scroll-hint pointer-events-none absolute inset-x-0 bottom-4 flex flex-col items-center gap-1 text-[10px] uppercase tracking-[0.25em] text-white/70" aria-hidden>
            <span>Scroll untuk menjelajah</span><ArrowDown className="h-4 w-4" />
          </div>
        </section>

        {/* 02 Tentang Equity Tower — foto penuh layar, teks minimal */}
        <section id="tentang-equity-tower" className="snap relative flex min-h-[100dvh] items-end overflow-hidden bg-[#0f1a33] text-[#f6f1e7]">
          <Photo src={images.lounge.src} alt={images.lounge.alt} className="absolute inset-0" label="Foto ilustrasi — ganti dengan foto kantor resmi" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,26,51,.35)_0%,rgba(15,26,51,.25)_40%,rgba(15,26,51,.94)_88%)]" />
          <div className="relative mx-auto w-full max-w-7xl px-5 pb-16 pt-32 sm:px-8 sm:pb-24">
            <ChapterHead dark no="02" kicker="Kantor pusat" title={<>Tentang<br /><em className="text-[#e4c98f]">Equity Tower.</em></>} />
            <Reveal delay={150}><p className="font-display mt-7 max-w-xl text-2xl font-light leading-snug sm:text-3xl">{about.lead}</p></Reveal>
            <Reveal delay={250}>
              <div className="mt-8 flex flex-wrap gap-2">
                <Tag dark>{about.facts[0].value}</Tag><Tag dark>Kantor pusat: {about.facts[1].value}</Tag>
              </div>
            </Reveal>
            <NextChapter dark id={next(1).id} label={next(1).title} onGo={go} />
          </div>
        </section>

        {/* 03 Produk Kami — terkunci; scroll menggeser kartu ke samping */}
        <section id="produk" className="snap relative bg-[#0f1a33] text-[#f6f1e7]"><Fade from="#0f1a33" />
          <PinnedCards
            items={products.categories}
            head={<>
              <ChapterHead dark no="03" kicker="Perdagangan berjangka" title={<>Kenali kategorinya,<br /><em className="text-[#e4c98f]">sebelum produknya.</em></>} />
              <div className="mt-5"><Tag dark>Contoh edukatif — bukan daftar produk resmi</Tag></div>
            </>}
          />
        </section>

        {/* 04 Cara Kerja — layar terkunci; langkah muncul satu per satu saat di-scroll */}
        <section id="cara-kerja" className="snap relative"><Fade from="#0f1a33" />
          <StepsReveal
            steps={howItWorks.steps}
            head={<ChapterHead no="04" kicker="Mekanisme" title={<>Empat langkah,<br /><em className="text-[#9a7633]">tanpa terburu-buru.</em></>} />}
            closing={<p className="font-display max-w-2xl text-2xl font-light leading-snug sm:text-4xl">Untung dan rugi bisa terjadi <em className="text-[#9a7633]">ke dua arah.</em></p>}
          />
        </section>

        {/* 05 Kepercayaan — ikon + judul, detail di FAQ */}
        <section id="kepercayaan" className="snap relative bg-[#ebe2cf]"><Fade from="#f6f1e7" />
          <div className="pb-24 sm:pb-36">
            <TrustReveal
              items={trust.checklist}
              head={<ChapterHead no="05" kicker="Transparansi" title={<>Percaya setelah<br /><em className="text-[#9a7633]">memverifikasi.</em></>} />}
              foot={<div className="flex flex-wrap items-center gap-2">{trust.credentials.map((c) => <Tag key={c.label}>{c.label}: menunggu dokumen</Tag>)}</div>}
            />
            <div className="mx-auto mt-16 max-w-7xl px-5 sm:px-8">
              <Reveal><h3 className="font-display text-3xl font-light">Ada pertanyaan?</h3></Reveal>
              <div className="mt-4">
                {trust.faq.map((f, i) => {
                  const open = openFaq === i;
                  return (
                    <div key={f.q} className="border-b border-[#13203d]/20">
                      <button onClick={() => setOpenFaq(open ? null : i)} aria-expanded={open} aria-controls={`faq-${i}`} id={`faq-btn-${i}`} className="flex w-full items-center justify-between gap-4 py-5 text-left min-h-14" data-testid={`button-faq-${i}`}>
                        <span className="text-lg">{f.q}</span>{open ? <Minus className="h-5 w-5 shrink-0 text-[#9a7633]" /> : <Plus className="h-5 w-5 shrink-0 text-[#9a7633]" />}
                      </button>
                      <div id={`faq-${i}`} role="region" aria-labelledby={`faq-btn-${i}`} hidden={!open} className="pb-6 pr-8 leading-relaxed text-[#4a5368]">{f.a}</div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="mx-auto max-w-7xl px-5 sm:px-8"><NextChapter id={next(4).id} label={next(4).title} onGo={go} /></div>
          </div>
        </section>

        {/* 06 Tim Kami — layar terkunci; kartu muncul satu per satu saat di-scroll */}
        <section id="tim-kami" className="snap relative"><Fade from="#ebe2cf" />
          <TeamReveal
            roles={people.roles}
            head={<>
              <ChapterHead no="06" kicker="Tim Equity Tower" title={<>Orang di balik<br /><em className="text-[#9a7633]">setiap percakapan.</em></>} />
              <div className="mt-4"><Tag>Placeholder — bukan susunan tim resmi</Tag></div>
            </>}
          />
        </section>

        {/* 07 Edukasi & Risiko — judul saja, ketuk untuk membuka */}
        <section id="edukasi-risiko" className="snap bg-[#0f1a33] text-[#f6f1e7]">
          <div className="grid lg:grid-cols-2">
            <div className="relative min-h-[40vh] lg:min-h-full"><Photo src={images.learn.src} alt={images.learn.alt} className="absolute inset-0" /></div>
            <div className="px-5 py-20 sm:px-12 sm:py-32">
              <ChapterHead dark no="07" kicker="Edukasi" title={<>Pahami risikonya<br /><em className="text-[#e4c98f]">lebih dulu.</em></>} />
              <ol className="mt-10">
                {lessons.map((l, i) => {
                  const open = openLesson === i;
                  return (
                    <li key={l.t} className="border-t border-white/10 last:border-b">
                      <button onClick={() => setOpenLesson(open ? null : i)} aria-expanded={open} aria-controls={`lesson-${i}`} className="flex min-h-14 w-full items-center gap-4 py-4 text-left" data-testid={`button-lesson-${i}`}>
                        <span className="font-display text-sm text-[#c9a45c]">{String(i + 1).padStart(2, "0")}</span>
                        <span className="font-display flex-1 text-2xl font-light">{l.t}</span>
                        {open ? <Minus className="h-5 w-5 shrink-0 text-[#c9a45c]" /> : <Plus className="h-5 w-5 shrink-0 text-[#c9a45c]" />}
                      </button>
                      <div id={`lesson-${i}`} hidden={!open} className="pb-5 pl-9 pr-8 text-sm leading-relaxed text-white/70">{l.d}</div>
                    </li>
                  );
                })}
              </ol>
              <Reveal><p className="mt-8 border border-[#c9a45c]/40 p-5 text-sm leading-relaxed text-[#e4c98f]" role="note"><strong>Peringatan risiko. </strong>{riskNote}</p></Reveal>
              <NextChapter dark id={next(6).id} label={next(6).title} onGo={go} />
            </div>
          </div>
        </section>

        {/* 08 Mari Bicara — layar terkunci; elemen muncul berurutan saat di-scroll */}
        <section id="mari-bicara" className="snap relative"><Fade from="#0f1a33" />
          <ClosingReveal
            head={<ChapterHead no="08" kicker="Konsultasi" title={<>Mari bicara,<br /><em className="text-[#9a7633]">tanpa terburu-buru.</em></>} />}
            lead={<p className="mt-6 text-lg text-[#4a5368]">Tidak ada keputusan yang perlu diambil hari ini.</p>}
            steps={["Hubungi perwakilan Anda", "Jadwalkan konsultasi", "Pelajari dokumen resmi"]}
            actions={
              <div className="flex flex-col gap-3 sm:flex-row">
                <button onClick={consult} className="flex min-h-14 items-center justify-center gap-2 rounded-full bg-[#13203d] px-8 text-lg font-semibold text-[#f6f1e7] hover:bg-[#1c2c52]" data-testid="button-connect-whatsapp"><MessageCircle className="h-5 w-5" />{ctaLabel}</button>
                <button onClick={share} className="flex min-h-14 items-center justify-center gap-2 rounded-full border border-[#13203d]/30 px-8 hover:bg-[#13203d]/5" data-testid="button-connect-share"><Share2 className="h-5 w-5" />Bagikan presentasi ini</button>
              </div>
            }
            note={!formatWa(brand.whatsappNumber) ? <div className="mt-6"><Tag>Kontak resmi menunggu verifikasi</Tag></div> : undefined}
          />
        </section>
      </main>

      <footer className="bg-[#0b1427] px-5 pb-28 pt-12 text-xs leading-relaxed text-white/55 sm:px-8 sm:pb-12">
        <div className="mx-auto max-w-7xl space-y-4">
          <p className="max-w-3xl">{riskNote}</p>
          <p>Seluruh foto pada presentasi ini adalah ilustrasi dan akan diganti dengan foto resmi. {brand.logoNote}.</p>
          <p className="text-white/35">© {brand.legalName} · {brand.office} · Presentasi Prospek</p>
        </div>
      </footer>

      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3 pb-[env(safe-area-inset-bottom)]">
        <button onClick={() => go("selamat-datang")} aria-label="Kembali ke atas" className={`flex h-11 w-11 items-center justify-center rounded-full border border-[#13203d]/15 bg-[#f6f1e7] text-[#13203d] shadow-md transition-opacity duration-300 ${progress > 0.08 ? "opacity-100" : "pointer-events-none opacity-0"}`} tabIndex={progress > 0.08 ? 0 : -1} aria-hidden={progress > 0.08 ? undefined : true} data-testid="button-back-to-top"><ArrowUp className="h-5 w-5" /></button>
      </div>

      <Dialog open={contact} onOpenChange={setContact}>
        <DialogContent className="w-[calc(100%-2rem)] border-0 bg-[#f6f1e7] p-7 sm:p-8 sm:rounded-none border-t-4 border-t-[#c9a45c]">
          <DialogTitle className="font-display pr-6 text-2xl sm:text-3xl font-light text-[#13203d]">Nomor WhatsApp resmi sedang dikonfirmasi</DialogTitle>
          <DialogDescription className="text-base leading-relaxed text-[#4a5368]">
            Kami tidak membuka percakapan ke nomor yang belum terverifikasi. Untuk menjadwalkan konsultasi, silakan balas langsung kepada perwakilan BPF Equity Tower yang mengirimkan tautan ini kepada Anda, melalui percakapan yang sama.
          </DialogDescription>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <button onClick={() => setContact(false)} className="min-h-12 rounded-full bg-[#13203d] px-6 font-semibold text-[#f6f1e7]" data-testid="button-dialog-close">Mengerti</button>
            <button onClick={share} className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#13203d]/30 px-6" data-testid="button-dialog-share"><Share2 className="h-4 w-4" />Bagikan presentasi</button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
