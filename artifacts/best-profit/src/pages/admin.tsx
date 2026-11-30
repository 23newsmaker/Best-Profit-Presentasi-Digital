import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { adminSections, type AdminSection, type Content, type ContentKey, type Field } from "@workspace/content";
import { apiUrl, resolveImg } from "@/content/use-content";

// Nilai form berbentuk JSON bebas; bentuk pastinya divalidasi server memakai skema yang sama.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type V = any;

interface Issue { path: string; message: string }
interface ApiResult<T> { ok: boolean; status: number; data: T }

async function api<T = V>(path: string, init: { method?: string; json?: unknown; body?: BodyInit; headers?: Record<string, string> } = {}): Promise<ApiResult<T>> {
  const headers: Record<string, string> = { "X-Requested-With": "bp-admin", ...init.headers };
  let body = init.body;
  if (init.json !== undefined) { headers["Content-Type"] = "application/json"; body = JSON.stringify(init.json); }
  try {
    const r = await fetch(apiUrl(path), { method: init.method ?? "GET", headers, body, credentials: "same-origin" });
    let data: V = null;
    try { data = await r.json(); } catch { /* respons tanpa body */ }
    return { ok: r.ok, status: r.status, data };
  } catch {
    return { ok: false, status: 0, data: { error: "Server tidak terjangkau. Pastikan API berjalan." } as T };
  }
}

function emptyOf(f: Field): V {
  if (f.kind === "object") return Object.fromEntries(f.fields.map((x) => [x.key, emptyOf(x)]));
  if (f.kind === "list") return [];
  return "";
}

const inputCls = "w-full rounded-md border border-[#0d1347]/20 bg-white px-3 py-2 text-[15px] text-[#0d1347] outline-none focus:border-[#d0101f] focus:ring-2 focus:ring-[#d0101f]/20";
const btnCls = "inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50";

function ImageField({ field, value, onChange }: { field: Field; value: string; onChange: (v: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const upload = async (file: File | undefined) => {
    if (!file) return;
    setErr("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) { setErr("Gunakan JPG, PNG, atau WebP."); return; }
    if (file.size > 5 * 1024 * 1024) { setErr("Ukuran maksimal 5 MB."); return; }
    setBusy(true);
    const r = await api<{ src?: string; error?: string }>("admin/upload", { method: "POST", body: file, headers: { "Content-Type": file.type } });
    setBusy(false);
    if (r.ok && r.data?.src) onChange(r.data.src);
    else setErr(r.data?.error ?? "Upload gagal.");
    if (input.current) input.current.value = "";
  };
  return (
    <div>
      <span className="mb-1 block text-sm font-semibold">{field.label}</span>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="aspect-[4/3] w-full overflow-hidden rounded-md bg-[#0d1347] sm:w-56">
          {value ? <img src={resolveImg(value)} alt="" className="h-full w-full object-cover" /> : null}
        </div>
        <div className="flex flex-col gap-2">
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" id={`file-${field.key}-${value}`} onChange={(e) => void upload(e.target.files?.[0])} />
          <button type="button" disabled={busy} onClick={() => input.current?.click()} className={`${btnCls} bg-[#0d1347] text-white hover:bg-[#1a2260]`}>{busy ? "Mengunggah…" : value ? "Ganti foto" : "Unggah foto"}</button>
          {value && field.key !== "src" && (
            <button type="button" onClick={() => onChange("")} className={`${btnCls} border border-[#0d1347]/20 text-[#0d1347] hover:bg-[#0d1347]/5`}>Hapus foto</button>
          )}
          <p className="text-xs text-[#0d1347]/60">JPG, PNG, atau WebP · maks 5 MB</p>
          {err && <p role="alert" className="text-sm font-medium text-[#d0101f]">{err}</p>}
        </div>
      </div>
    </div>
  );
}

function FieldEditor({ field, value, onChange, bare = false }: { field: Field; value: V; onChange: (v: V) => void; bare?: boolean }) {
  if (field.kind === "object") {
    const body = field.fields.map((f) => (
      <FieldEditor key={f.key} field={f} value={value?.[f.key]} onChange={(v) => onChange({ ...value, [f.key]: v })} />
    ));
    if (bare) return <div className="space-y-4">{body}</div>;
    return (
      <fieldset className="space-y-4 rounded-lg border border-[#0d1347]/15 p-4">
        <legend className="px-2 text-sm font-bold text-[#d0101f]">{field.label}</legend>
        {body}
      </fieldset>
    );
  }
  if (field.kind === "list") {
    const items: V[] = Array.isArray(value) ? value : [];
    const set = (next: V[]) => onChange(next);
    const move = (i: number, d: number) => {
      const j = i + d;
      if (j < 0 || j >= items.length) return;
      const next = items.slice();
      [next[i], next[j]] = [next[j]!, next[i]!];
      set(next);
    };
    return (
      <div>
        <span className="mb-2 block text-sm font-semibold">{field.label} <span className="font-normal text-[#0d1347]/50">({items.length})</span></span>
        <div className="space-y-3">
          {items.map((it, i) => (
            <div key={i} className="rounded-lg border border-[#0d1347]/15 bg-[#f7f8fc] p-3">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#0d1347]/60">{field.itemLabel} {i + 1}</span>
                {!field.fixed && (
                  <div className="flex gap-1">
                    <button type="button" aria-label="Naikkan" disabled={i === 0} onClick={() => move(i, -1)} className={`${btnCls} min-h-8 px-2 hover:bg-[#0d1347]/10`}>↑</button>
                    <button type="button" aria-label="Turunkan" disabled={i === items.length - 1} onClick={() => move(i, 1)} className={`${btnCls} min-h-8 px-2 hover:bg-[#0d1347]/10`}>↓</button>
                    <button type="button" aria-label="Hapus" disabled={items.length <= field.min} onClick={() => set(items.filter((_, j) => j !== i))} className={`${btnCls} min-h-8 px-2 text-[#d0101f] hover:bg-[#d0101f]/10`}>Hapus</button>
                  </div>
                )}
              </div>
              <FieldEditor bare field={field.item} value={it} onChange={(v) => set(items.map((x, j) => (j === i ? v : x)))} />
            </div>
          ))}
        </div>
        {!field.fixed && items.length < field.max && (
          <button type="button" onClick={() => set([...items, emptyOf(field.item)])} className={`${btnCls} mt-3 border border-dashed border-[#0d1347]/30 hover:bg-[#0d1347]/5`}>+ Tambah {field.itemLabel.toLowerCase()}</button>
        )}
      </div>
    );
  }
  if (field.kind === "image") return <ImageField field={field} value={value ?? ""} onChange={onChange} />;
  const id = `f-${field.key}-${field.label}`;
  return (
    <label htmlFor={id} className="block">
      <span className="mb-1 block text-sm font-semibold">{field.label}</span>
      {field.kind === "textarea" ? (
        <textarea id={id} rows={4} className={inputCls} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input id={id} type={field.kind === "phone" ? "tel" : "text"} className={inputCls} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />
      )}
      {field.hint && <span className="mt-1 block text-xs text-[#0d1347]/60">{field.hint}</span>}
    </label>
  );
}

function Login({ onDone, enabled }: { onDone: () => void; enabled: boolean }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setErr("");
    const r = await api<{ error?: string }>("admin/login", { method: "POST", json: { password: pw } });
    setBusy(false);
    if (r.ok) onDone();
    else setErr(r.data?.error ?? "Login gagal.");
  };
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-[#0a0f3d] px-5">
      <form onSubmit={submit} className="w-full max-w-sm rounded-xl bg-white p-7 shadow-2xl">
        <h1 className="text-xl font-extrabold text-[#0d1347]">Admin Best Profit</h1>
        <p className="mt-1 text-sm text-[#0d1347]/60">Masuk untuk mengubah isi presentasi.</p>
        {!enabled ? (
          <p role="alert" className="mt-5 rounded-md bg-[#fdecee] p-3 text-sm text-[#d0101f]">Admin belum aktif: isi ADMIN_PASSWORD dan SESSION_SECRET di file .env server, lalu jalankan ulang.</p>
        ) : (
          <>
            <label className="mt-6 block">
              <span className="mb-1 block text-sm font-semibold text-[#0d1347]">Password</span>
              <input type="password" autoFocus autoComplete="current-password" className={inputCls} value={pw} onChange={(e) => setPw(e.target.value)} />
            </label>
            {err && <p role="alert" className="mt-3 text-sm font-medium text-[#d0101f]">{err}</p>}
            <button disabled={busy || !pw} className={`${btnCls} mt-5 w-full bg-[#d0101f] text-white hover:bg-[#b00d1a]`}>{busy ? "Memeriksa…" : "Masuk"}</button>
          </>
        )}
      </form>
    </div>
  );
}

function Editor({ onLogout }: { onLogout: () => void }) {
  const qc = useQueryClient();
  const [content, setContent] = useState<Content | null>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const [active, setActive] = useState<ContentKey>(adminSections[0]!.key);
  // Draf menyimpan kunci bagiannya, supaya tidak pernah tampil di bagian lain saat berpindah.
  const [draftState, setDraftState] = useState<{ key: ContentKey; value: V } | null>(null);
  const draft: V = draftState?.key === active ? draftState.value : null;
  const setDraft = (value: V) => setDraftState({ key: active, value });
  const [status, setStatus] = useState<{ ok: boolean; text: string; issues?: Issue[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const section = useMemo(() => adminSections.find((s) => s.key === active)!, [active]);

  const load = useCallback(async () => {
    const r = await api<{ content: Content; saved: string[] }>("admin/content");
    if (r.status === 401) { onLogout(); return; }
    if (r.ok) { setContent(r.data.content); setSaved(r.data.saved); }
    else setStatus({ ok: false, text: "Gagal memuat isi dari server." });
  }, [onLogout]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { if (content) setDraftState({ key: active, value: structuredClone(content[active]) }); }, [content, active]);

  const dirty = content != null && JSON.stringify(draft) !== JSON.stringify(content[active]);
  const choose = (key: ContentKey) => {
    if (key === active) return;
    if (dirty && !window.confirm("Perubahan di bagian ini belum disimpan. Pindah dan buang perubahan?")) return;
    setStatus(null);
    setActive(key);
  };

  const finish = (key: ContentKey, value: V, text: string) => {
    setContent((c) => (c ? { ...c, [key]: value } : c));
    void qc.invalidateQueries({ queryKey: ["content"] });
    setStatus({ ok: true, text });
  };
  const save = async () => {
    setBusy(true); setStatus(null);
    const r = await api<{ value?: V; error?: string; issues?: Issue[] }>(`admin/content/${active}`, { method: "PUT", json: draft });
    setBusy(false);
    if (r.status === 401) { onLogout(); return; }
    if (r.ok) { setSaved((s) => (s.includes(active) ? s : [...s, active])); finish(active, r.data.value, "Tersimpan. Halaman publik sudah memakai isi terbaru."); }
    else setStatus({ ok: false, text: r.data?.error ?? "Gagal menyimpan.", issues: r.data?.issues });
  };
  const reset = async () => {
    if (!window.confirm("Kembalikan bagian ini ke isi bawaan? Perubahan yang sudah disimpan akan hilang.")) return;
    setBusy(true); setStatus(null);
    const r = await api<{ value?: V; error?: string }>(`admin/content/${active}`, { method: "DELETE" });
    setBusy(false);
    if (r.status === 401) { onLogout(); return; }
    if (r.ok) { setSaved((s) => s.filter((k) => k !== active)); finish(active, r.data.value, "Dikembalikan ke isi bawaan."); }
    else setStatus({ ok: false, text: r.data?.error ?? "Gagal mengembalikan." });
  };
  const logout = async () => { await api("admin/logout", { method: "POST" }); onLogout(); };

  const groups = useMemo(() => {
    const g = new Map<string, AdminSection[]>();
    for (const s of adminSections) g.set(s.group, [...(g.get(s.group) ?? []), s]);
    return [...g.entries()];
  }, []);

  const rootIsList = section.fields.length === 1 && section.fields[0]!.key === "";

  return (
    <div className="min-h-[100dvh] bg-[#f4f5fa] text-[#0d1347]">
      <header className="sticky top-0 z-20 flex items-center justify-between gap-3 bg-[#0a0f3d] px-4 py-3 text-white sm:px-6">
        <div className="flex items-center gap-3">
          <img src={resolveImg("images/bpf-logo.png")} alt="" className="h-8 rounded-sm bg-white px-1.5" />
          <span className="text-sm font-bold tracking-wide">Admin</span>
        </div>
        <div className="flex items-center gap-2">
          <a href={import.meta.env.BASE_URL} target="_blank" rel="noreferrer" className={`${btnCls} bg-white/10 text-white hover:bg-white/20`}><span className="hidden sm:inline">Lihat presentasi</span><span className="sm:hidden">Lihat</span> ↗</a>
          <button onClick={() => void logout()} className={`${btnCls} bg-[#d0101f] text-white hover:bg-[#b00d1a]`}>Keluar</button>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 md:grid-cols-[16rem_1fr] sm:px-6">
        <nav aria-label="Bagian presentasi">
          <label className="block md:hidden">
            <span className="mb-1 block text-sm font-semibold">Bagian</span>
            <select className={inputCls} value={active} onChange={(e) => choose(e.target.value as ContentKey)}>
              {adminSections.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
            </select>
          </label>
          <div className="hidden space-y-5 md:block">
            {groups.map(([g, list]) => (
              <div key={g}>
                <p className="mb-1 px-2 text-xs font-bold uppercase tracking-wider text-[#0d1347]/50">{g}</p>
                {list.map((s) => (
                  <button key={s.key} onClick={() => choose(s.key)} aria-current={s.key === active ? "page" : undefined}
                    className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm font-medium transition-colors ${s.key === active ? "bg-[#0d1347] text-white" : "hover:bg-[#0d1347]/8"}`}>
                    <span>{s.label}</span>
                    {saved.includes(s.key) && <span className="h-2 w-2 rounded-full bg-[#ee2635]" title="Sudah diubah dari bawaan" />}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </nav>

        <main className="rounded-xl bg-white p-5 shadow-sm sm:p-7">
          {!content || draft == null ? (
            <p className="text-sm text-[#0d1347]/60">Memuat…</p>
          ) : (
            <>
              <h1 className="text-xl font-extrabold">{section.label}</h1>
              {section.hint && <p className="mt-1 text-sm text-[#0d1347]/65">{section.hint}</p>}
              <form className="mt-6 space-y-5" onSubmit={(e) => { e.preventDefault(); void save(); }}>
                {rootIsList ? (
                  <FieldEditor field={section.fields[0]!} value={draft} onChange={setDraft} />
                ) : (
                  section.fields.map((f) => (
                    <FieldEditor key={f.key} field={f} value={draft[f.key]} onChange={(v) => setDraft({ ...draft, [f.key]: v })} />
                  ))
                )}
                <div className="sticky bottom-0 -mx-5 flex flex-wrap items-center gap-3 border-t border-[#0d1347]/10 bg-white/95 px-5 py-3 backdrop-blur sm:-mx-7 sm:px-7">
                  <button type="submit" disabled={busy || !dirty} className={`${btnCls} bg-[#d0101f] text-white hover:bg-[#b00d1a]`}>{busy ? "Menyimpan…" : "Simpan perubahan"}</button>
                  <button type="button" disabled={busy || !dirty} onClick={() => setDraft(structuredClone(content[active]))} className={`${btnCls} border border-[#0d1347]/20 hover:bg-[#0d1347]/5`}>Batalkan</button>
                  <button type="button" disabled={busy || !saved.includes(active)} onClick={() => void reset()} className={`${btnCls} ml-auto text-[#d0101f] hover:bg-[#d0101f]/10`}>Kembalikan ke bawaan</button>
                  {dirty && <span className="text-xs font-semibold text-[#d0101f]">Belum disimpan</span>}
                </div>
                {status && (
                  <div role={status.ok ? "status" : "alert"} className={`rounded-md p-3 text-sm ${status.ok ? "bg-emerald-50 text-emerald-800" : "bg-[#fdecee] text-[#d0101f]"}`}>
                    <p className="font-semibold">{status.text}</p>
                    {status.issues && <ul className="mt-1 list-disc pl-5">{status.issues.map((i, k) => <li key={k}>{i.path || "isian"}: {i.message}</li>)}</ul>}
                  </div>
                )}
              </form>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default function Admin() {
  const [session, setSession] = useState<{ enabled: boolean; authed: boolean } | null>(null);
  const refresh = useCallback(async () => {
    const r = await api<{ enabled: boolean; authed: boolean }>("admin/session");
    setSession(r.ok ? r.data : { enabled: false, authed: false });
  }, []);
  useEffect(() => {
    document.title = "Admin — Best Profit";
    const meta = document.createElement("meta");
    meta.name = "robots"; meta.content = "noindex,nofollow";
    document.head.appendChild(meta);
    void refresh();
    return () => { meta.remove(); };
  }, [refresh]);

  if (!session) return <div className="flex min-h-[100dvh] items-center justify-center bg-[#0a0f3d] text-sm text-white/70">Memuat…</div>;
  if (!session.authed) return <Login enabled={session.enabled} onDone={() => void refresh()} />;
  return <Editor onLogout={() => void refresh()} />;
}
