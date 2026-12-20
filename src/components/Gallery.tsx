import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { REMOTE_SAVE_ENABLED } from "../config";
import { SEED_GALLERY, type GalleryItem } from "../data/content";
import { useLocalStorage } from "../hooks/useLocalStorage";
import {
  fetchApprovedGallery,
  GALLERY_ALLOWED_TYPES,
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES,
  saveGalleryLink,
  STORAGE_ENABLED,
  uploadGalleryFile,
} from "../lib/remote";
import { cn } from "../utils/cn";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

type Filter = "all" | "image" | "video";

// أنماط توزيع تجعل الشبكة غير متكررة
const SPANS = [
  "sm:col-span-2 sm:row-span-2",
  "",
  "",
  "sm:row-span-2",
  "",
  "sm:col-span-2",
  "",
  "sm:col-span-2 sm:row-span-2",
  "",
  "",
];

export function Gallery() {
  const [saved, setSaved, persisted] = useLocalStorage<GalleryItem[]>("yml:gallery", []);
  const [session, setSession] = useState<GalleryItem[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<number | null>(null);
  const [panel, setPanel] = useState(false);
  const [mode, setMode] = useState<"file" | "link">("file");
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [linkType, setLinkType] = useState<"image" | "video">("image");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [remote, setRemote] = useState<GalleryItem[]>([]);
  const [busy, setBusy] = useState(false);
  const canUpload = REMOTE_SAVE_ENABLED && STORAGE_ENABLED;

  // المواد المعتمدة من الزوار (إن كان Firebase مفعّلًا)
  useEffect(() => {
    if (!REMOTE_SAVE_ENABLED) return;
    let alive = true;
    fetchApprovedGallery()
      .then((r) => alive && setRemote(r))
      .catch(() => {
        /* نكتفي بالمواد المحلية */
      });
    return () => {
      alive = false;
    };
  }, []);

  const savedSrcs = new Set(saved.map((x) => x.src));
  const all = [...session, ...saved, ...remote.filter((r) => !savedSrcs.has(r.src)), ...SEED_GALLERY];
  const items = filter === "all" ? all : all.filter((i) => i.type === filter);

  const close = useCallback(() => setOpen(null), []);
  const step = useCallback(
    (d: number) => setOpen((o) => (o === null ? o : (o + d + items.length) % items.length)),
    [items.length]
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      // في الاتجاه من اليمين لليسار: السهم الأيمن = السابق
      if (e.key === "ArrowRight") step(-1);
      if (e.key === "ArrowLeft") step(1);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close, step]);

  const addFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const list = Array.from(files);
    setBusy(true);
    const added: GalleryItem[] = [];
    let rejected = 0;
    let tooBig = 0;
    let uploaded = 0;
    let failed = 0;
    for (let i = 0; i < list.length; i++) {
      const f = list[i];
      const isImg = f.type.startsWith("image/");
      const isVid = f.type.startsWith("video/");
      if ((!isImg && !isVid) || (canUpload && !GALLERY_ALLOWED_TYPES.includes(f.type))) {
        rejected++;
        continue;
      }
      if (canUpload && f.size > (isImg ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES)) {
        tooBig++;
        continue;
      }
      const type = isImg ? "image" : "video";
      const itemTitle = title.trim() || f.name.replace(/\.[^.]+$/, "");
      if (canUpload) {
        try {
          await uploadGalleryFile(f, itemTitle, type);
          uploaded++;
        } catch {
          failed++;
        }
      }
      added.push({ id: `f${Date.now()}${i}`, type, src: URL.createObjectURL(f), title: itemTitle, user: true, session: true });
    }
    if (added.length) {
      setSession((p) => [...added, ...p]);
      setFilter("all");
    }
    const notes: string[] = [];
    if (added.length) {
      if (!canUpload) notes.push(`أُضيف ${added.length} من الملفات إلى المعرض. تظهر لك في هذه الجلسة فقط، وتختفي عند إغلاق الصفحة.`);
      else {
        if (uploaded) notes.push(`رُفع ${uploaded} من الملفات وهي بانتظار المراجعة، وستظهر للجميع بعد اعتمادها.`);
        if (failed) notes.push(`تعذّر رفع ${failed} من الملفات، وتظهر لك في هذه الجلسة فقط.`);
      }
    }
    if (rejected) notes.push(`تُجوهل ${rejected} لعدم دعم صيغتها.`);
    if (tooBig) notes.push(`تُجوهل ${tooBig} لتجاوز الحجم المسموح (الصور ١٠ م.ب، الفيديو ٣٠ م.ب).`);
    setMsg({ ok: added.length > 0, text: notes.join(" ") || "لم يُضف أي ملف. اختر صورة أو مقطع فيديو." });
    setBusy(false);
    setTitle("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const addLink = async (e: FormEvent) => {
    e.preventDefault();
    let parsed: URL | null = null;
    try {
      parsed = new URL(url.trim());
    } catch {
      /* invalid */
    }
    if (!parsed || !/^https?:$/.test(parsed.protocol)) {
      setMsg({ ok: false, text: "الرابط غير صالح. يجب أن يبدأ بـ https://" });
      return;
    }
    const item: GalleryItem = {
      id: `l${Date.now()}`,
      type: linkType,
      src: parsed.toString(),
      title: title.trim() || "مادة جديدة",
      user: true,
    };
    let remoteOk = false;
    if (REMOTE_SAVE_ENABLED && parsed.protocol === "https:") {
      setBusy(true);
      try {
        await saveGalleryLink({ type: item.type, src: item.src, title: item.title });
        remoteOk = true;
      } catch {
        /* نحفظها محليًا فقط */
      }
      setBusy(false);
    }
    setSaved((p) => [item, ...p]);
    setFilter("all");
    setUrl("");
    setTitle("");
    setMsg({
      ok: true,
      text: remoteOk
        ? "أُضيفت المادة إلى معرضك، وأُرسلت للمراجعة وستظهر للجميع بعد اعتمادها."
        : persisted
          ? "أُضيفت المادة إلى المعرض، وهي محفوظة على هذا الجهاز فقط."
          : "أُضيفت المادة لهذه الجلسة فقط.",
    });
  };

  const remove = (it: GalleryItem) => {
    if (it.session) {
      URL.revokeObjectURL(it.src);
      setSession((p) => p.filter((x) => x.id !== it.id));
    } else setSaved((p) => p.filter((x) => x.id !== it.id));
    setOpen(null);
  };

  const current = open !== null ? items[open] : null;

  return (
    <section id="gallery" className="relative bg-night py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <SectionHeading eyebrow="معرض العز" title="مشاهد تُجسّد الفخر" description="صورٌ ومقاطع وطنية. اضغط على أي مادة لعرضها كاملة، وأضف موادك من الجهاز أو من رابط." />

        <Reveal delay={0.1} className="mt-10 flex flex-wrap items-center justify-center gap-2">
          {([["all", "الكل"], ["image", "الصور"], ["video", "المقاطع"]] as [Filter, string][]).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setFilter(id)}
              aria-pressed={filter === id}
              className={cn(
                "rounded-full border px-6 py-2 text-sm transition-all",
                filter === id ? "border-gold bg-gold text-night" : "border-ivory/20 text-ivory/75 hover:border-gold/60"
              )}
            >
              {label}
            </button>
          ))}
          <button
            onClick={() => setPanel((p) => !p)}
            aria-expanded={panel}
            className="ms-0 rounded-full border border-gold/60 px-6 py-2 text-sm text-gold-light transition-colors hover:bg-gold/10 sm:ms-4"
          >
            {panel ? "إغلاق" : "＋ أضف مادة"}
          </button>
        </Reveal>

        {/* لوحة إضافة مواد جديدة */}
        <div className={cn("grid transition-all duration-500", panel ? "mt-8 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
          <div className="overflow-hidden">
            <div className="mx-auto max-w-3xl rounded-3xl border border-gold/35 bg-forest/70 p-6 sm:p-8">
              <div className="mb-5 flex gap-2" role="tablist">
                {([["file", "من جهازك"], ["link", "من رابط"]] as const).map(([id, label]) => (
                  <button
                    key={id}
                    role="tab"
                    aria-selected={mode === id}
                    onClick={() => { setMode(id); setMsg(null); }}
                    className={cn("rounded-full px-5 py-1.5 text-sm transition-colors", mode === id ? "bg-gold text-night" : "text-ivory/70 hover:text-ivory")}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <label className="block text-sm text-ivory/70" htmlFor="g-title">العنوان (اختياري)</label>
              <input
                id="g-title"
                value={title}
                maxLength={60}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-2 w-full rounded-xl border border-ivory/15 bg-white/5 px-4 py-3 text-ivory focus:border-gold focus:outline-none"
              />

              {mode === "file" ? (
                <div className="mt-5">
                  <input ref={fileRef} id="g-file" type="file" accept="image/*,video/*" multiple disabled={busy} className="sr-only" onChange={(e) => void addFiles(e.target.files)} />
                  <label
                    htmlFor="g-file"
                    className="flex cursor-pointer flex-col items-center gap-1 rounded-2xl border border-dashed border-gold/50 px-4 py-8 text-center transition-colors hover:bg-gold/5"
                  >
                    <span className="text-lg text-gold-light">{busy ? "جارٍ الرفع..." : "اختر صورًا أو مقاطع فيديو"}</span>
                    <span className="text-sm text-ivory/55">
                      {canUpload
                        ? "تُرفع للمراجعة ولا تظهر للجميع إلا بعد اعتمادها (صور حتى ١٠ م.ب، فيديو حتى ٣٠ م.ب)"
                        : "تظهر في هذه الجلسة فقط ولا تُرفع إلى أي خادم"}
                    </span>
                  </label>
                </div>
              ) : (
                <form onSubmit={addLink} className="mt-5 space-y-4">
                  <div>
                    <label className="block text-sm text-ivory/70" htmlFor="g-url">رابط الصورة أو الفيديو</label>
                    <input
                      id="g-url"
                      dir="ltr"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder="https://example.com/photo.jpg"
                      className="mt-2 w-full rounded-xl border border-ivory/15 bg-white/5 px-4 py-3 text-ivory placeholder:text-ivory/30 focus:border-gold focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex gap-2">
                      {(["image", "video"] as const).map((t) => (
                        <button
                          type="button"
                          key={t}
                          onClick={() => setLinkType(t)}
                          className={cn("rounded-full border px-4 py-1.5 text-sm", linkType === t ? "border-gold bg-gold/20 text-gold-light" : "border-ivory/20 text-ivory/70")}
                        >
                          {t === "image" ? "صورة" : "فيديو"}
                        </button>
                      ))}
                    </div>
                    <button type="submit" disabled={busy} className="ms-auto rounded-full bg-gold-gradient px-7 py-2.5 font-semibold text-night disabled:opacity-60">
                      {busy ? "جارٍ الإرسال..." : "أضف إلى المعرض"}
                    </button>
                  </div>
                </form>
              )}

              {msg && (
                <p role="status" className={cn("pop-in mt-5 rounded-xl border px-4 py-3 text-sm leading-relaxed", msg.ok ? "border-saudi-bright/50 bg-saudi/30" : "border-red-400/40 bg-red-900/20 text-red-100")}>
                  {msg.text}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* الشبكة */}
        <ul className="mt-12 grid grid-flow-dense auto-rows-[11rem] grid-cols-2 gap-3 sm:auto-rows-[13rem] sm:grid-cols-4 sm:gap-4 lg:auto-rows-[14rem]">
          {items.map((it, i) => (
            <li key={it.id} className={cn("pop-in group relative overflow-hidden rounded-2xl border border-white/10", filter === "all" ? SPANS[i % SPANS.length] : i % 5 === 0 ? "sm:col-span-2" : "")} style={{ animationDelay: `${Math.min(i, 8) * 50}ms` }}>
              <button onClick={() => setOpen(i)} className="absolute inset-0 h-full w-full text-start" aria-label={`عرض: ${it.title}`}>
                {it.type === "image" ? (
                  <img src={it.src} alt={it.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-110" />
                ) : it.poster ? (
                  <img src={it.poster} alt={it.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-110" />
                ) : (
                  <video src={it.src} muted preload="metadata" className="h-full w-full object-cover" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-night/90 via-transparent to-transparent opacity-80 transition-opacity group-hover:opacity-100" />
                {it.type === "video" && (
                  <span className="absolute start-3 top-3 flex h-11 w-11 items-center justify-center rounded-full border border-gold/70 bg-night/60 text-gold-light backdrop-blur">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M3 1.5v13l11-6.5z" /></svg>
                  </span>
                )}
                {it.user && <span className="absolute end-3 top-3 rounded-full bg-gold px-2.5 py-0.5 text-xs font-semibold text-night">أضفتَه</span>}
                <span className="absolute inset-x-0 bottom-0 p-4 font-serif text-lg text-ivory sm:text-xl">{it.title}</span>
              </button>
            </li>
          ))}
        </ul>
        {items.length === 0 && <p className="mt-12 text-center text-ivory/60">لا توجد مواد في هذا التصنيف بعد.</p>}

        <p className="mt-10 text-center text-sm text-ivory/45">
          بعض الصور والمقاطع من مكتبة <span dir="ltr">Pexels</span>. {REMOTE_SAVE_ENABLED ? "المواد التي ترسلها تُراجع قبل ظهورها للجميع." : "المواد التي تضيفها بنفسك تظهر لك وحدك على هذا الجهاز."}
        </p>
      </div>

      {/* العرض الكامل */}
      {current && (
        <div role="dialog" aria-modal="true" aria-label={current.title} className="fixed inset-0 z-[60] flex items-center justify-center bg-night/95 p-4 backdrop-blur-md sm:p-10" onClick={close}>
          <button onClick={close} aria-label="إغلاق" className="absolute end-4 top-4 flex h-12 w-12 items-center justify-center rounded-full border border-gold/50 text-2xl text-gold-light hover:bg-gold/10">
            ×
          </button>
          {items.length > 1 && (
            <>
              <button onClick={(e) => { e.stopPropagation(); step(-1); }} aria-label="السابق" className="absolute end-3 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-gold/50 bg-night/60 text-2xl text-gold-light hover:bg-gold/10 sm:end-8">
                ›
              </button>
              <button onClick={(e) => { e.stopPropagation(); step(1); }} aria-label="التالي" className="absolute start-3 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-gold/50 bg-night/60 text-2xl text-gold-light hover:bg-gold/10 sm:start-8">
                ‹
              </button>
            </>
          )}
          <figure key={current.id} className="pop-in flex max-h-full max-w-5xl flex-col items-center" onClick={(e) => e.stopPropagation()}>
            {current.type === "image" ? (
              <img src={current.src} alt={current.title} className="max-h-[78vh] max-w-full rounded-xl object-contain" />
            ) : (
              <video src={current.src} poster={current.poster} controls autoPlay playsInline className="max-h-[78vh] max-w-full rounded-xl" />
            )}
            <figcaption className="mt-4 flex flex-wrap items-center justify-center gap-4 text-center">
              <span className="font-display text-2xl text-gold-light">{current.title}</span>
              <span className="text-sm text-ivory/50">{(open ?? 0) + 1} / {items.length}</span>
              {current.user && (
                <button onClick={() => remove(current)} className="text-sm text-red-300 underline-offset-4 hover:underline">
                  إزالة من المعرض
                </button>
              )}
            </figcaption>
          </figure>
        </div>
      )}
    </section>
  );
}
