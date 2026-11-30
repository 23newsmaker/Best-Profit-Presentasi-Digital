import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Menu, X, MessageCircle, Share2, Plus, Minus, ImageIcon, ShieldCheck, Landmark, FileSearch, Layers, Building2, Users, Gem, TrendingUp, Banknote, Globe } from "lucide-react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useContent, resolveImg, brandAssets } from "@/content/use-content";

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
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${dark ? "border-[#ee2635]/50 text-[#ff6b75] bg-[#0a0f3d]/60 backdrop-blur" : "border-[#d0101f]/40 text-[#d0101f] bg-[#fdecee]"}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />{children}
    </span>
  );
}

function ChapterHead({ no, title, kicker, dark = false }: { no: string; title: ReactNode; kicker: string; dark?: boolean }) {
  return (
    <Reveal>
      <div className={`flex items-baseline gap-4 text-xs font-semibold uppercase tracking-[0.25em] ${dark ? "text-[#ee2635]" : "text-[#d0101f]"}`}>
        <span className="font-display text-base normal-case tracking-normal">Bab {no}</span>
        <span className="h-px flex-1 max-w-24 bg-current opacity-50" />
        <span>{kicker}</span>
      </div>
      <h2 className={`font-display mt-5 text-[2.5rem] leading-[1.02] sm:text-6xl lg:text-7xl font-light tracking-tight ${dark ? "text-[#ffffff]" : "text-[#0d1347]"}`}>{title}</h2>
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
    <figure ref={ref} className={`${className.includes("absolute") ? "" : "relative"} overflow-hidden bg-[#0d1347] ${className}`}>
      <motion.img src={src} alt={alt} loading="lazy" className="h-full w-full object-cover" style={reduce ? undefined : { y, scale: 1.16 }} />
      {!src.includes("/api/uploads/") && <figcaption className="absolute left-3 top-3"><Tag dark>{label}</Tag></figcaption>}
    </figure>
  );
}

/* ---------- Panggung terkunci ala video: tiap bab punya komposisi sendiri ---------- */

const near = (d: number) => Math.min(1, Math.abs(d));

/** Pembungkus: area tinggi + layar yang menempel; anak menerima progres scroll (0..1). */
function Pinned({ vh, className = "", children }: { vh: number; className?: string; children: (p: MotionValue<number>, reduce: boolean) => ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const reduce = !!useReducedMotion();
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  return (
    <div ref={wrap} style={reduce ? undefined : { height: `${vh}dvh` }} className={className}>
      <div className={reduce ? "px-5 py-20 sm:px-8" : "sticky top-0 h-[100dvh] overflow-hidden"}>{children(scrollYProgress, reduce)}</div>
    </div>
  );
}

function StageHead({ no, title, a, b, accent = "text-[#ff6b75]", tagClass = "" }: { no: string; title: string; a: string; b: string; accent?: string; tagClass?: string }) {
  return (
    <div className="mx-auto w-full max-w-7xl px-5 pt-20 sm:px-8">
      {tagClass ? (
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${tagClass}`}>Bab {no} · {title}</span>
      ) : (
        <Tag dark>Bab {no} · {title}</Tag>
      )}
      <h3 className="font-display mt-4 text-3xl leading-[1.02] sm:text-5xl">{a}<br /><em className={accent}>{b}</em></h3>
    </div>
  );
}

function ScrollFoot({ p, dark = true }: { p: MotionValue<number>; dark?: boolean }) {
  return (
    <div className="absolute inset-x-0 bottom-0 px-5 pb-8 text-center sm:px-8" aria-hidden>
      <div className={`mx-auto h-px max-w-md ${dark ? "bg-white/20" : "bg-black/20"}`}><motion.div className="h-full origin-left bg-white" style={{ scaleX: p }} /></div>
      <p className="mt-4 text-[11px] uppercase tracking-[0.25em] text-white/60">( Scroll untuk menjelajah )</p>
    </div>
  );
}

function PlainList({ rows }: { rows: readonly { t: string; s?: string }[] }) {
  return (
    <ul className="mx-auto mt-8 max-w-xl space-y-5">
      {rows.map((r, i) => (
        <li key={i} className="border-t border-white/20 pt-4"><p className="font-display text-2xl">{r.t}</p>{r.s && <p className="mt-1 text-white/70">{r.s}</p>}</li>
      ))}
    </ul>
  );
}

/* ----- Bab 03: karusel benda besar; tetangga tampak samar di tepi, judul di kiri bawah ----- */
const productIcons = [Gem, TrendingUp, Banknote, Globe];

function CarouselObject({ item, i, n, p }: { item: { name: string; img?: string }; i: number; n: number; p: MotionValue<number> }) {
  const pos = (v: number) => i - v * (n - 1);
  const x = useTransform(p, (v) => `${pos(v) * 58}vw`);
  const scale = useTransform(p, (v) => 1 - near(pos(v)) * 0.38);
  const opacity = useTransform(p, (v) => 1 - near(pos(v)) * 0.78);
  const rotate = useTransform(p, (v) => pos(v) * 7);
  const Icon = productIcons[i % productIcons.length];
  return (
    <motion.div style={{ x, scale, opacity, rotate }} className="absolute left-1/2 top-1/2 -ml-[6.5rem] -mt-[6.5rem] flex h-52 w-52 items-center justify-center overflow-hidden rounded-3xl border border-white/20 bg-[linear-gradient(145deg,#1a2672,#0d1347)] shadow-[0_30px_80px_rgba(0,0,0,.5)]" data-testid={`product-obj-${i}`}>
      {item.img ? <img src={resolveImg(item.img)} alt={item.name} loading="lazy" className="h-full w-full object-cover" /> : <Icon className="h-24 w-24 text-[#ff6b75]" strokeWidth={1.2} aria-hidden />}
    </motion.div>
  );
}

function CarouselText({ item, i, n, p }: { item: { name: string; s: string }; i: number; n: number; p: MotionValue<number> }) {
  const d = (v: number) => i - v * (n - 1);
  const opacity = useTransform(p, (v) => 1 - near(d(v) * 1.8));
  const y = useTransform(p, (v) => d(v) * 26);
  return (
    <motion.div style={{ opacity, y }} className="absolute inset-x-0 bottom-0" data-testid={`product-text-${i}`}>
      <span className="font-display text-sm text-[#ff6b75]">{String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</span>
      <h4 className="font-display mt-1 text-5xl uppercase leading-[0.95] sm:text-7xl">{item.name}</h4>
      <p className="mt-3 flex gap-2 text-base text-white/75 sm:text-lg"><span className="text-[#ee2635]">+</span>{item.s}</p>
    </motion.div>
  );
}

function ProductCarousel({ head, tag, items }: { head: ReactNode; tag?: ReactNode; items: readonly { name: string; s: string; img?: string }[] }) {
  const n = items.length;
  return (
    <Pinned vh={100 + n * 60} className="bg-[#0a0f3d] text-white">
      {(p, reduce) => reduce ? (
        <div>{head}{tag}<PlainList rows={items.map((it) => ({ t: it.name, s: it.s }))} /></div>
      ) : (
        <>
          {head}
          {tag && <div className="mx-auto mt-3 w-full max-w-7xl px-5 sm:px-8">{tag}</div>}
          <div className="absolute inset-x-0 bottom-52 top-52">
            {items.map((it, i) => <CarouselObject key={i} item={it} i={i} n={n} p={p} />)}
          </div>
          <div className="absolute inset-x-0 bottom-20 mx-auto h-36 w-full max-w-7xl px-5 sm:px-8">
            <div className="relative h-full">{items.map((it, i) => <CarouselText key={i} item={it} i={i} n={n} p={p} />)}</div>
          </div>
          <ScrollFoot p={p} />
        </>
      )}
    </Pinned>
  );
}

/* ----- Bab 04: tumpukan kartu di atas latar merah; kartu baru naik menimpa yang lama ----- */
function DeckCard({ step, i, n, p }: { step: { t: string; s: string }; i: number; n: number; p: MotionValue<number> }) {
  const t = (v: number) => (v / 0.82) * n;
  const arrive = (v: number) => (i === 0 ? 1 : Math.min(1, Math.max(0, t(v) - i + 1)));
  const depth = (v: number) => Math.min(n - 1 - i, Math.max(0, t(v) - i));
  const y = useTransform(p, (v) => (1 - arrive(v)) * 380 - depth(v) * 18);
  const scale = useTransform(p, (v) => 1 - depth(v) * 0.05);
  const opacity = useTransform(p, (v) => (0.35 + 0.65 * arrive(v)) * (1 - depth(v) * 0.16));
  const rotate = useTransform(p, (v) => (i % 2 ? 1 : -1) * ((1 - arrive(v)) * 5 + depth(v) * 0.8));
  return (
    <motion.li style={{ y, scale, opacity, rotate, zIndex: i }} className="absolute inset-0 flex list-none flex-col justify-between border-t-4 border-[#0d1347] bg-white p-6 text-[#0d1347] shadow-[0_24px_60px_rgba(0,0,0,.35)]" data-testid={`deck-card-${i}`}>
      <span className="font-display text-7xl leading-none text-[#d0101f]">{String(i + 1).padStart(2, "0")}</span>
      <div>
        <h4 className="font-display text-3xl leading-tight">{step.t}</h4>
        <p className="mt-2 text-base text-[#4a5368]">{step.s}</p>
      </div>
    </motion.li>
  );
}

function StepsDeck({ no, title, a, b, steps, closing }: { no: string; title: string; a: string; b: string; steps: readonly { t: string; s: string }[]; closing: ReactNode }) {
  const n = steps.length;
  return (
    <Pinned vh={100 + n * 70} className="bg-[linear-gradient(160deg,#d0101f_0%,#6b0812_100%)] text-white">
      {(p, reduce) => reduce ? (
        <div><h3 className="font-display text-4xl">{a} {b}</h3><PlainList rows={steps} /><div className="mt-8">{closing}</div></div>
      ) : (
        <>
          <StageHead no={no} title={title} a={a} b={b} accent="text-[#ffd0d4]" tagClass="border-white/50 bg-black/20 text-white" />
          <ol className="relative mx-auto mt-8 h-[17rem] w-[min(calc(100%-2.5rem),22rem)] sm:h-[18rem]">
            {steps.map((st, i) => <DeckCard key={i} step={st} i={i} n={n} p={p} />)}
          </ol>
          <FootFade p={p}>{closing}</FootFade>
          <ScrollFoot p={p} />
        </>
      )}
    </Pinned>
  );
}

function FootFade({ p, children }: { p: MotionValue<number>; children: ReactNode }) {
  const opacity = useTransform(p, [0.86, 0.97], [0, 1]);
  const y = useTransform(p, [0.86, 0.97], [24, 0]);
  return <motion.div style={{ opacity, y }} className="absolute inset-x-0 bottom-24 px-5 text-center font-display text-xl leading-tight sm:text-3xl">{children}</motion.div>;
}

/* ----- Bab 05: ikon mengorbit; yang di puncak jadi aktif dan judulnya muncul di bawah ----- */
function OrbitNode({ i, n, p }: { i: number; n: number; p: MotionValue<number> }) {
  const theta = (i * 2 * Math.PI) / n - Math.PI / 2;
  const d = (v: number) => i - v * (n - 1);
  const counter = useTransform(p, (v) => (v * (n - 1) * 360) / n);
  const scale = useTransform(p, (v) => 1 + (1 - near(d(v))) * 0.4);
  const glow = useTransform(p, (v) => 1 - near(d(v)));
  return (
    <div className="absolute" style={{ left: `${50 + 50 * Math.cos(theta)}%`, top: `${50 + 50 * Math.sin(theta)}%` }}>
      <motion.div style={{ rotate: counter, scale }} className="relative -ml-8 -mt-8 flex h-16 w-16 items-center justify-center rounded-full border border-white/25 bg-[#13206b]">
        <motion.span style={{ opacity: glow }} className="absolute inset-0 rounded-full bg-[#ee2635] shadow-[0_0_40px_rgba(238,38,53,.6)]" />
        <ShieldCheck className="relative h-7 w-7 text-white" aria-hidden />
      </motion.div>
    </div>
  );
}

function OrbitLabel({ title, i, n, p }: { title: string; i: number; n: number; p: MotionValue<number> }) {
  const d = (v: number) => i - v * (n - 1);
  const opacity = useTransform(p, (v) => 1 - near(d(v) * 1.8));
  const y = useTransform(p, (v) => d(v) * 24);
  return (
    <motion.div style={{ opacity, y }} className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center" data-testid={`orbit-label-${i}`}>
      <span className="font-display text-sm text-[#ff6b75]">{String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</span>
      <h4 className="font-display mt-1 text-3xl uppercase leading-[1] sm:text-5xl">{title}</h4>
    </motion.div>
  );
}

function TrustOrbit({ no, title, a, b, items }: { no: string; title: string; a: string; b: string; items: readonly { t: string }[] }) {
  const n = items.length;
  return (
    <Pinned vh={100 + n * 60} className="bg-[#0a0f3d] text-white">
      {(p, reduce) => reduce ? (
        <div><h3 className="font-display text-4xl">{a} {b}</h3><PlainList rows={items} /></div>
      ) : (
        <OrbitStage p={p} head={<StageHead no={no} title={title} a={a} b={b} />} items={items} n={n} />
      )}
    </Pinned>
  );
}

function OrbitStage({ p, head, items, n }: { p: MotionValue<number>; head: ReactNode; items: readonly { t: string }[]; n: number }) {
  const rotate = useTransform(p, (v) => (-v * (n - 1) * 360) / n);
  return (
    <>
      {head}
      <div className="absolute left-1/2 top-[49%] aspect-square w-[min(66vw,17rem)] -translate-x-1/2 -translate-y-1/2" aria-hidden>
        <span className="absolute inset-0 rounded-full border border-white/20" />
        <span className="absolute inset-[18%] rounded-full border border-dashed border-white/15" />
        <ShieldCheck className="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 text-white/10" />
        <motion.div style={{ rotate }} className="absolute inset-0">
          {items.map((_, i) => <OrbitNode key={i} i={i} n={n} p={p} />)}
        </motion.div>
      </div>
      <div className="absolute inset-x-0 bottom-28 h-28">
        {items.map((it, i) => <OrbitLabel key={i} title={it.t} i={i} n={n} p={p} />)}
      </div>
      <ScrollFoot p={p} />
    </>
  );
}

/* ----- Bab 06: bingkai foto mengipas; yang aktif terangkat dan lurus ----- */
function FanFrame({ role, name, photo, img, i, n, p }: { role: string; name: string; photo: string; img?: string; i: number; n: number; p: MotionValue<number> }) {
  const mid = (n - 1) / 2;
  const spread = Math.min(64, 220 / Math.max(1, n - 1));
  const d = (v: number) => i - v * (n - 1);
  const x = (i - mid) * spread;
  const rotate = useTransform(p, (v) => (i - mid) * 7 * near(d(v)));
  const y = useTransform(p, (v) => -52 * (1 - near(d(v))));
  const scale = useTransform(p, (v) => 0.9 + 0.22 * (1 - near(d(v))));
  const opacity = useTransform(p, (v) => 0.5 + 0.5 * (1 - near(d(v))));
  const zIndex = useTransform(p, (v) => Math.round((1 - near(d(v))) * 20));
  return (
    <motion.div style={{ x, rotate, y, scale, opacity, zIndex, transformOrigin: "50% 100%" }} className="absolute bottom-0 left-1/2 -ml-[4.75rem] w-[9.5rem] bg-white p-1.5 shadow-[0_20px_50px_rgba(0,0,0,.5)]" data-testid={`placeholder-person-${i + 1}`}>
      <div className="relative flex aspect-[4/5] items-center justify-center overflow-hidden bg-[#0d1347]">
        {img ? (
          <img src={resolveImg(img)} alt={`${name}, ${role}`} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <>
            <ImageIcon className="h-7 w-7 text-[#ee2635]/60" aria-hidden />
            <span className="absolute bottom-2 left-2 text-[9px] uppercase tracking-[0.16em] text-white/55">{photo}</span>
          </>
        )}
      </div>
    </motion.div>
  );
}

function FanLabel({ role, name, i, n, p }: { role: string; name: string; i: number; n: number; p: MotionValue<number> }) {
  const d = (v: number) => i - v * (n - 1);
  const opacity = useTransform(p, (v) => 1 - near(d(v) * 1.8));
  const y = useTransform(p, (v) => d(v) * 20);
  return (
    <motion.div style={{ opacity, y }} className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
      <span className="text-[11px] uppercase tracking-[0.2em] text-[#ff6b75]">{role}</span>
      <h4 className="font-display mt-1 text-3xl leading-tight sm:text-4xl">{name}</h4>
    </motion.div>
  );
}

function TeamFan({ no, title, a, b, tag, roles }: { no: string; title: string; a: string; b: string; tag?: ReactNode; roles: readonly { role: string; name: string; photo: string; img?: string }[] }) {
  const n = roles.length;
  return (
    <Pinned vh={100 + n * 55} className="bg-[#0d1347] text-white">
      {(p, reduce) => reduce ? (
        <div><h3 className="font-display text-4xl">{a} {b}</h3>{tag}<PlainList rows={roles.map((r) => ({ t: r.name, s: r.role }))} /></div>
      ) : (
        <>
          <StageHead no={no} title={title} a={a} b={b} />
          {tag && <div className="mx-auto mt-3 w-full max-w-7xl px-5 sm:px-8">{tag}</div>}
          <div className="absolute inset-x-0 bottom-52 mx-auto h-[13.5rem]">
            {roles.map((r, i) => <FanFrame key={i} role={r.role} name={r.name} photo={r.photo} img={r.img} i={i} n={n} p={p} />)}
          </div>
          <div className="absolute inset-x-0 bottom-28 h-20">
            {roles.map((r, i) => <FanLabel key={i} role={r.role} name={r.name} i={i} n={n} p={p} />)}
          </div>
          <ScrollFoot p={p} />
        </>
      )}
    </Pinned>
  );
}

/* ----- Bab 08: tipografi besar rata kiri, angka raksasa di belakang; tombol di akhir ----- */
function BigSlide({ i, n, p, big, children }: { i: number; n: number; p: MotionValue<number>; big?: string; children: ReactNode }) {
  const mid = (i + 0.5) / n, half = 0.5 / n;
  const offset = (v: number) => {
    let d = (v - mid) / half;
    if (i === 0 && d < 0) d = 0;
    if (i === n - 1 && d > 0) d = 0;
    return d;
  };
  const ease = (v: number) => Math.min(1, Math.max(0, (Math.abs(offset(v)) - 0.78) / 0.22));
  const opacity = useTransform(p, (v) => 1 - ease(v));
  const y = useTransform(p, (v) => Math.sign(offset(v)) * ease(v) * 50);
  const pointerEvents = useTransform(opacity, (o) => (o > 0.5 ? ("auto" as const) : ("none" as const)));
  return (
    <motion.div style={{ opacity, y, pointerEvents }} className="absolute inset-0 flex flex-col justify-end px-6 pb-40 sm:px-12" data-testid={`closing-slide-${i}`}>
      {big && <span aria-hidden className="font-display pointer-events-none absolute -right-2 top-24 select-none text-[15rem] leading-none text-white/[0.07] sm:text-[26rem]">{big}</span>}
      <div className="relative mx-auto w-full max-w-7xl">{children}</div>
    </motion.div>
  );
}

function ClosingBig({ no, title, a, b, steps, finale }: { no: string; title: string; a: string; b: string; steps: readonly string[]; finale: ReactNode }) {
  const n = steps.length + 1;
  return (
    <Pinned vh={100 + n * 65} className="bg-[linear-gradient(180deg,#0a0f3d_0%,#17257a_100%)] text-white">
      {(p, reduce) => reduce ? (
        <div><h3 className="font-display text-4xl">{a} {b}</h3><PlainList rows={steps.map((s) => ({ t: s }))} /><div className="mx-auto mt-8 max-w-xl">{finale}</div></div>
      ) : (
        <>
          <StageHead no={no} title={title} a={a} b={b} />
          {steps.map((st, i) => (
            <BigSlide key={i} i={i} n={n} p={p} big={String(i + 1)}>
              <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#ff6b75]">Langkah {i + 1}</span>
              <h4 className="font-display mt-3 max-w-md text-5xl leading-[0.98] sm:text-7xl">{st}</h4>
            </BigSlide>
          ))}
          <BigSlide i={n - 1} n={n} p={p}><div className="max-w-md">{finale}</div></BigSlide>
          <ScrollFoot p={p} />
        </>
      )}
    </Pinned>
  );
}

/* ---------- Alur pengawasan (bab 05): panggung gelap ala video — ikon dalam cincin, tahap berganti saat di-scroll ---------- */
const flowIcons = [Landmark, FileSearch, Layers, Building2, Users];

function FlowSlide({ item, i, n, progress, reduce }: { item: { t: string; s: string }; i: number; n: number; progress: MotionValue<number>; reduce: boolean }) {
  // d: 0 = tahap ini di tengah jendelanya, 1 = sudah sepenuhnya keluar. Tahap pertama dan terakhir tidak memudar di sisi luarnya.
  const mid = (i + 0.5) / n, half = 0.5 / n;
  const offset = (p: number) => {
    let d = (p - mid) / half;
    if (i === 0 && d < 0) d = 0;
    if (i === n - 1 && d > 0) d = 0;
    return d;
  };
  const ease = (p: number) => Math.min(1, Math.max(0, (Math.abs(offset(p)) - 0.78) / 0.22));
  const opacity = useTransform(progress, (p) => 1 - ease(p));
  const y = useTransform(progress, (p) => Math.sign(offset(p)) * ease(p) * 50);
  const scale = useTransform(progress, (p) => 1 - ease(p) * 0.12);
  const Icon = flowIcons[i % flowIcons.length];
  return (
    <motion.div style={reduce ? undefined : { opacity, y, scale }} className={reduce ? "flex flex-col items-center py-10 text-center" : "absolute inset-0 flex flex-col items-center justify-center px-6 text-center"} data-testid={`legal-stage-${i}`}>
      <div className="relative flex h-52 w-52 items-center justify-center sm:h-60 sm:w-60">
        <motion.span aria-hidden className="absolute inset-0 rounded-full border border-dashed border-white/25" animate={reduce ? undefined : { rotate: 360 }} transition={{ duration: 40, repeat: Infinity, ease: "linear" }} />
        <span aria-hidden className="absolute inset-6 rounded-full border border-white/15" />
        <span className="relative flex h-28 w-28 items-center justify-center rounded-full bg-[#ee2635] shadow-[0_0_60px_rgba(238,38,53,.45)] sm:h-32 sm:w-32">
          <Icon className="h-12 w-12 text-white sm:h-14 sm:w-14" aria-hidden strokeWidth={1.6} />
        </span>
      </div>
      <span className="font-display mt-8 text-sm text-[#ff6b75]">{String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</span>
      <h4 className="font-display mt-2 text-4xl uppercase leading-[0.95] sm:text-6xl">{item.t}</h4>
      <p className="mt-4 max-w-xs text-base text-white/70 sm:max-w-md sm:text-lg">{item.s}</p>
    </motion.div>
  );
}

/** Tombol di bawahnya membuka skema lengkap (gambar). */
function LegalStage({ flow, image }: { flow: readonly { t: string; s: string }[]; image: { src: string; alt: string } }) {
  const wrap = useRef<HTMLDivElement>(null);
  const reduce = !!useReducedMotion();
  const [open, setOpen] = useState(false);
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  const n = flow.length;
  return (
    <>
      <div ref={wrap} style={reduce ? undefined : { height: `${100 + n * 70}dvh` }} className="bg-[#0a0f3d] text-white" data-testid="stage-legal">
        <div className={reduce ? "px-5 py-20" : "sticky top-0 flex h-[100dvh] flex-col overflow-hidden pt-20"}>
          <div className="mx-auto w-full max-w-7xl px-5 sm:px-8"><Tag dark>Alur pengawasan</Tag></div>
          <div className={reduce ? "" : "relative flex-1"}>
            {flow.map((it, i) => <FlowSlide key={i} item={it} i={i} n={n} progress={scrollYProgress} reduce={reduce} />)}
          </div>
          {!reduce && (
            <div className="px-5 pb-8 text-center sm:px-8" aria-hidden>
              <div className="mx-auto h-px max-w-md bg-white/15"><motion.div className="h-full origin-left bg-[#ee2635]" style={{ scaleX: scrollYProgress }} /></div>
              <p className="mt-4 text-[11px] uppercase tracking-[0.25em] text-white/60">( Scroll untuk menjelajah )</p>
            </div>
          )}
        </div>
      </div>
      <div className="mx-auto mt-8 flex max-w-7xl flex-col items-center px-5 sm:px-8">
        <p className="max-w-md text-center text-sm text-[#4a5368]">Ringkasan dari dokumen perusahaan. Tetap cocokkan sendiri lewat situs resmi regulator.</p>
        <button type="button" onClick={() => setOpen(true)} className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-full border border-[#0d1347]/25 px-6 font-semibold text-[#0d1347] hover:bg-[#0d1347]/5" data-testid="button-open-scheme"><ImageIcon className="h-4 w-4" aria-hidden />Lihat skema lengkap</button>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-md gap-3 overflow-auto border-0 bg-white p-4">
          <DialogTitle className="pr-8 text-base font-semibold text-[#0d1347]">Skema legalitas</DialogTitle>
          <DialogDescription className="sr-only">Gambar skema alur pengawasan perdagangan berjangka</DialogDescription>
          <img src={resolveImg(image.src)} alt={image.alt} className="block h-auto w-full" data-testid="img-legal-scheme" />
        </DialogContent>
      </Dialog>
    </>
  );
}

/** Transisi warna lembut di tepi atas bab: memudar dari warna bab sebelumnya. */
function Fade({ from }: { from: string }) {
  return <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-24" style={{ background: `linear-gradient(to bottom, ${from}, transparent)` }} />;
}

function NextChapter({ id, label, onGo, dark = false }: { id: string; label: string; onGo: (id: string) => void; dark?: boolean }) {
  return (
    <button onClick={() => onGo(id)} className={`mt-16 inline-flex min-h-11 items-center gap-2 text-sm font-semibold ${dark ? "text-[#ff6b75]" : "text-[#d0101f]"} hover:underline underline-offset-4`} data-testid={`button-next-${id}`}>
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
  const content = useContent();
  const { brand: brandData, chapters, hero, about, products, howItWorks, trust, people, closing } = content;
  const brand = { ...brandData, ...brandAssets };
  const lessons = content.risk.lessons;
  const riskNote = content.risk.riskNote;
  const consultMessage = content.messages.consult;
  const shareMessage = (url: string) => content.messages.share.split("{url}").join(url);
  const images = {
    hero: { src: resolveImg(content.images.hero.src), alt: content.images.hero.alt },
    lounge: { src: resolveImg(content.images.lounge.src), alt: content.images.lounge.alt },
    learn: { src: resolveImg(content.images.learn.src), alt: content.images.learn.alt },
  };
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
    <div className="grain min-h-[100dvh] bg-[#ffffff] text-[#0d1347]">
      <a href="#selamat-datang" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:bg-[#ffffff] focus:px-4 focus:py-2">Lewati ke konten</a>

      <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${scrolled ? "bg-[#0a0f3d]/92 backdrop-blur-md" : "bg-transparent"}`}>
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
          <button onClick={() => go("selamat-datang")} className="flex items-center gap-3 min-h-11" data-testid="link-home" aria-label="Kembali ke awal">
            <img src={brand.logoLight} alt="Logo Best Profit" className="h-9 w-auto" />
            <span className="hidden sm:block text-[11px] uppercase tracking-[0.22em] text-[#ffffff]/70">{brand.office}</span>
          </button>
          <div className="flex items-center gap-1 text-[#ffffff]">
            <span className="mr-3 hidden md:flex items-baseline gap-2 text-xs tracking-wide" aria-live="polite">
              <span className="font-display text-[#ee2635]">{cur.no}</span><span className="text-[#ffffff]/80">{cur.title}</span>
            </span>
            <button onClick={consult} className="mr-1 flex h-9 items-center gap-1.5 rounded-full bg-[#ee2635] px-3.5 text-xs font-semibold text-white" data-testid="button-header-whatsapp"><MessageCircle className="h-4 w-4" />Konsultasi</button>
            <button onClick={share} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10" aria-label="Bagikan presentasi via WhatsApp" data-testid="button-share-header"><Share2 className="h-5 w-5" /></button>
            <button ref={menuButton} onClick={() => setMenu(true)} className="flex h-11 items-center gap-2 rounded-full px-3 hover:bg-white/10" aria-label="Buka daftar bab" aria-expanded={menu} aria-haspopup="dialog" data-testid="button-menu">
              <span className="hidden sm:inline text-xs uppercase tracking-[0.2em]">Bab</span><Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div className="h-[2px] bg-white/10" role="progressbar" aria-label="Kemajuan presentasi" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full origin-left bg-[#ee2635]" style={{ transform: `scaleX(${progress})` }} />
        </div>
      </header>

      <nav aria-label="Navigasi bab" className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 lg:block">
        <ul className="flex flex-col gap-1">
          {chapters.map((c, i) => (
            <li key={c.id}>
              <button onClick={() => go(c.id)} className="group flex h-8 items-center justify-end gap-3" aria-label={`Bab ${c.no}: ${c.title}`} aria-current={i === active ? "step" : undefined} data-testid={`button-rail-${c.id}`}>
                <span className="rounded bg-[#0a0f3d] px-2 py-1 text-[11px] text-[#ffffff] opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">{c.title}</span>
                <span className={`block h-px transition-all duration-500 ${i === active ? "w-8 bg-[#ee2635]" : "w-4 bg-[#8b93a7]"}`} />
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
            className="fixed inset-0 z-[70] overflow-y-auto bg-[#0a0f3d] text-[#ffffff] data-[state=open]:animate-in data-[state=open]:fade-in-0 duration-300 focus:outline-none"
          >
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
              <DialogPrimitive.Title className="text-[11px] uppercase tracking-[0.25em] text-[#ee2635]">Daftar Bab</DialogPrimitive.Title>
              <DialogPrimitive.Description className="sr-only">Pilih bab untuk langsung menuju bagian tersebut.</DialogPrimitive.Description>
              <DialogPrimitive.Close className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10" aria-label="Tutup daftar bab" data-testid="button-menu-close"><X className="h-6 w-6" /></DialogPrimitive.Close>
            </div>
            <ol className="mx-auto max-w-7xl px-5 pb-10 sm:px-8">
              {chapters.map((c, i) => (
                <li key={c.id} className="border-b border-white/10">
                  <button onClick={() => go(c.id)} aria-current={i === active ? "step" : undefined} className="flex w-full items-baseline gap-5 py-4 text-left min-h-14" data-testid={`link-chapter-${c.id}`}>
                    <span className={`font-display text-sm ${i === active ? "text-[#ee2635]" : "text-white/40"}`}>{c.no}</span>
                    <span className={`font-display text-[1.75rem] leading-tight sm:text-5xl font-light ${i === active ? "text-[#ffffff]" : "text-white/70"}`}>{c.title}</span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="mx-auto flex max-w-7xl flex-wrap gap-3 px-5 pb-12 sm:px-8">
              <button onClick={consult} className="flex min-h-12 items-center gap-2 rounded-full bg-[#ee2635] px-6 font-semibold text-white" data-testid="button-menu-contact"><MessageCircle className="h-5 w-5" />{ctaLabel}</button>
              <button onClick={share} className="flex min-h-12 items-center gap-2 rounded-full border border-white/25 px-6" data-testid="button-menu-share"><Share2 className="h-5 w-5" />Bagikan presentasi</button>
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>

      <main>
        {/* 01 Selamat Datang */}
        <section id="selamat-datang" className="snap relative flex min-h-[100dvh] items-end overflow-hidden bg-[#0a0f3d] text-[#ffffff]">
          <motion.div className="absolute inset-x-0 -top-[8%] bottom-0" style={reduceMotion ? undefined : { y: heroY }}>
            <img src={images.hero.src} alt={images.hero.alt} className="kenburns h-full w-full object-cover" />
          </motion.div>
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,15,61,.55)_0%,rgba(10,15,61,.2)_35%,rgba(10,15,61,.92)_85%)]" />
          <div className="absolute right-5 top-24 sm:right-8">{!content.images.hero.src.startsWith("/api/") && <Tag dark>Foto ilustrasi</Tag>}</div>
          <div className="relative mx-auto w-full max-w-7xl px-5 pb-14 pt-32 sm:px-8 sm:pb-20">
            <Reveal><p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#ee2635]">Bab 01 · {hero.eyebrow}</p></Reveal>
            <Reveal delay={120}><h1 className="font-display mt-5 text-[3.2rem] leading-[0.95] sm:text-8xl lg:text-[8.5rem] font-light tracking-tight">{hero.titleA}<br /><em className="text-[#ff6b75]">{hero.titleB}</em></h1></Reveal>
            <Reveal delay={240}><p className="mt-7 max-w-xl text-base sm:text-lg leading-relaxed text-[#ffffff]/85">{hero.intro}</p></Reveal>
          </div>
          <div className="scroll-hint pointer-events-none absolute inset-x-0 bottom-4 flex flex-col items-center gap-1 text-[10px] uppercase tracking-[0.25em] text-white/70" aria-hidden>
            <span>Scroll untuk menjelajah</span><ArrowDown className="h-4 w-4" />
          </div>
        </section>

        {/* 02 Tentang Equity Tower — foto penuh layar, teks minimal */}
        <section id="tentang-equity-tower" className="snap relative flex min-h-[100dvh] items-end overflow-hidden bg-[#0a0f3d] text-[#ffffff]">
          <Photo src={images.lounge.src} alt={images.lounge.alt} className="absolute inset-0" label="Foto ilustrasi — ganti dengan foto kantor resmi" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,15,61,.35)_0%,rgba(10,15,61,.25)_40%,rgba(10,15,61,.94)_88%)]" />
          <div className="relative mx-auto w-full max-w-7xl px-5 pb-16 pt-32 sm:px-8 sm:pb-24">
            <ChapterHead dark no={chapters[1].no} kicker={chapters[1].kicker} title={<>{chapters[1].titleA}<br /><em className="text-[#ff6b75]">{chapters[1].titleB}</em></>} />
            <Reveal delay={150}><p className="font-display mt-7 max-w-xl text-2xl font-light leading-snug sm:text-3xl">{about.lead}</p></Reveal>
            {about.address && <Reveal delay={200}><p className="mt-5 max-w-xl text-sm leading-relaxed text-white/75" data-testid="text-address">{about.address}</p></Reveal>}
            <Reveal delay={250}>
              <div className="mt-8 flex flex-wrap gap-2">
                <Tag dark>{brand.legalName}</Tag><Tag dark>Kantor pusat: {brand.headquarters}</Tag>
              </div>
            </Reveal>
            <NextChapter dark id={next(1).id} label={next(1).title} onGo={go} />
          </div>
        </section>

        {/* 03 Produk Kami — terkunci; scroll menggeser kartu ke samping */}
        <section id="produk" className="snap relative bg-[#0a0f3d] text-[#ffffff]"><Fade from="#0a0f3d" />
          <ProductCarousel
            items={products.categories}
            head={<StageHead no={chapters[2].no} title={chapters[2].title} a={chapters[2].titleA} b={chapters[2].titleB} />}
            tag={products.tag ? <Tag dark>{products.tag}</Tag> : undefined}
          />
        </section>

        {/* 04 Cara Kerja — layar terkunci; langkah muncul satu per satu saat di-scroll */}
        <section id="cara-kerja" className="snap relative"><Fade from="#0a0f3d" />
          <StepsDeck
            no={chapters[3].no} title={chapters[3].title} a={chapters[3].titleA} b={chapters[3].titleB}
            steps={howItWorks.steps}
            closing={<p>{howItWorks.closingA} <em className="text-[#ffd0d4]">{howItWorks.closingB}</em></p>}
          />
        </section>

        {/* 05 Kepercayaan — ikon + judul, detail di FAQ */}
        <section id="kepercayaan" className="snap relative bg-[#eef0f7]"><Fade from="#ffffff" />
          <div className="pb-24 sm:pb-36">
            <TrustOrbit no={chapters[4].no} title={chapters[4].title} a={chapters[4].titleA} b={chapters[4].titleB} items={trust.checklist} />
            <LegalStage flow={trust.flow} image={trust.flowImage} />
            <div className="mx-auto mt-16 max-w-7xl px-5 sm:px-8">
              <Reveal><h3 className="font-display text-3xl font-light">{trust.faqTitle}</h3></Reveal>
              <div className="mt-4">
                {trust.faq.map((f, i) => {
                  const open = openFaq === i;
                  return (
                    <div key={f.q} className="border-b border-[#0d1347]/20">
                      <button onClick={() => setOpenFaq(open ? null : i)} aria-expanded={open} aria-controls={`faq-${i}`} id={`faq-btn-${i}`} className="flex w-full items-center justify-between gap-4 py-5 text-left min-h-14" data-testid={`button-faq-${i}`}>
                        <span className="text-lg">{f.q}</span>{open ? <Minus className="h-5 w-5 shrink-0 text-[#d0101f]" /> : <Plus className="h-5 w-5 shrink-0 text-[#d0101f]" />}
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
        <section id="tim-kami" className="snap relative"><Fade from="#eef0f7" />
          <TeamFan
            roles={people.roles}
            no={chapters[5].no} title={chapters[5].title} a={chapters[5].titleA} b={chapters[5].titleB}
            tag={people.tag ? <Tag dark>{people.tag}</Tag> : undefined}
          />
        </section>

        {/* 07 Edukasi & Risiko — judul saja, ketuk untuk membuka */}
        <section id="edukasi-risiko" className="snap bg-[#0a0f3d] text-[#ffffff]">
          <div className="grid lg:grid-cols-2">
            <div className="relative min-h-[40vh] lg:min-h-full"><Photo src={images.learn.src} alt={images.learn.alt} className="absolute inset-0" /></div>
            <div className="px-5 py-20 sm:px-12 sm:py-32">
              <ChapterHead dark no={chapters[6].no} kicker={chapters[6].kicker} title={<>{chapters[6].titleA}<br /><em className="text-[#ff6b75]">{chapters[6].titleB}</em></>} />
              <ol className="mt-10">
                {lessons.map((l, i) => {
                  const open = openLesson === i;
                  return (
                    <li key={l.t} className="border-t border-white/10 last:border-b">
                      <button onClick={() => setOpenLesson(open ? null : i)} aria-expanded={open} aria-controls={`lesson-${i}`} className="flex min-h-14 w-full items-center gap-4 py-4 text-left" data-testid={`button-lesson-${i}`}>
                        <span className="font-display text-sm text-[#ee2635]">{String(i + 1).padStart(2, "0")}</span>
                        <span className="font-display flex-1 text-2xl font-light">{l.t}</span>
                        {open ? <Minus className="h-5 w-5 shrink-0 text-[#ee2635]" /> : <Plus className="h-5 w-5 shrink-0 text-[#ee2635]" />}
                      </button>
                      <div id={`lesson-${i}`} hidden={!open} className="pb-5 pl-9 pr-8 text-sm leading-relaxed text-white/70">{l.d}</div>
                    </li>
                  );
                })}
              </ol>
              <Reveal><p className="mt-8 border border-[#ee2635]/40 p-5 text-sm leading-relaxed text-[#ff6b75]" role="note"><strong>Peringatan risiko. </strong>{riskNote}</p></Reveal>
              <NextChapter dark id={next(6).id} label={next(6).title} onGo={go} />
            </div>
          </div>
        </section>

        {/* 08 Mari Bicara — layar terkunci; elemen muncul berurutan saat di-scroll */}
        <section id="mari-bicara" className="snap relative"><Fade from="#0a0f3d" />
          <ClosingBig
            no={chapters[7].no} title={chapters[7].title} a={chapters[7].titleA} b={chapters[7].titleB}
            steps={closing.steps}
            finale={
              <div>
                <p className="font-display text-3xl leading-tight sm:text-4xl">{closing.lead}</p>
                <div className="mt-8 flex flex-col gap-3">
                  <button onClick={consult} className="flex min-h-14 items-center justify-center gap-2 rounded-full bg-[#ee2635] px-8 text-lg font-semibold text-white hover:bg-[#d0101f]" data-testid="button-connect-whatsapp"><MessageCircle className="h-5 w-5" />{ctaLabel}</button>
                  <button onClick={share} className="flex min-h-14 items-center justify-center gap-2 rounded-full border border-white/30 px-8 hover:bg-white/10" data-testid="button-connect-share"><Share2 className="h-5 w-5" />Bagikan presentasi ini</button>
                </div>
                {!formatWa(brand.whatsappNumber) && closing.note ? <div className="mt-6"><Tag dark>{closing.note}</Tag></div> : null}
              </div>
            }
          />
        </section>
      </main>

      <footer className="bg-[#060924] px-5 pb-28 pt-12 text-xs leading-relaxed text-white/55 sm:px-8 sm:pb-12">
        <div className="mx-auto max-w-7xl space-y-4">
          <p className="max-w-3xl">{riskNote}</p>
          <p>Seluruh foto pada presentasi ini adalah ilustrasi dan akan diganti dengan foto resmi. {brandAssets.logoNote}.</p>
          <p className="text-white/35">© {brand.legalName} · {brand.office} · Presentasi Prospek</p>
        </div>
      </footer>

      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3 pb-[env(safe-area-inset-bottom)]">
        <button onClick={() => go("selamat-datang")} aria-label="Kembali ke atas" className={`flex h-11 w-11 items-center justify-center rounded-full border border-[#0d1347]/15 bg-[#ffffff] text-[#0d1347] shadow-md transition-opacity duration-300 ${progress > 0.08 ? "opacity-100" : "pointer-events-none opacity-0"}`} tabIndex={progress > 0.08 ? 0 : -1} aria-hidden={progress > 0.08 ? undefined : true} data-testid="button-back-to-top"><ArrowUp className="h-5 w-5" /></button>
      </div>

      <Dialog open={contact} onOpenChange={setContact}>
        <DialogContent className="w-[calc(100%-2rem)] border-0 bg-[#ffffff] p-7 sm:p-8 sm:rounded-none border-t-4 border-t-[#ee2635]">
          <DialogTitle className="font-display pr-6 text-2xl sm:text-3xl font-light text-[#0d1347]">Nomor WhatsApp resmi sedang dikonfirmasi</DialogTitle>
          <DialogDescription className="text-base leading-relaxed text-[#4a5368]">
            Kami tidak membuka percakapan ke nomor yang belum terverifikasi. Untuk menjadwalkan konsultasi, silakan balas langsung kepada perwakilan BPF Equity Tower yang mengirimkan tautan ini kepada Anda, melalui percakapan yang sama.
          </DialogDescription>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <button onClick={() => setContact(false)} className="min-h-12 rounded-full bg-[#0d1347] px-6 font-semibold text-[#ffffff]" data-testid="button-dialog-close">Mengerti</button>
            <button onClick={share} className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#0d1347]/30 px-6" data-testid="button-dialog-share"><Share2 className="h-4 w-4" />Bagikan presentasi</button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
