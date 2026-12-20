import { useState, type FormEvent } from "react";
import { img, REMOTE_SAVE_ENABLED } from "../config";
import { PHRASES } from "../data/content";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { saveShare } from "../lib/remote";
import { cn } from "../utils/cn";
import { Ornament } from "./Ornament";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

type Entry = { id: string; name: string; message: string; phrase: string; createdAt: string; remote: boolean };
type Status = { tone: "ok" | "warn" | "error"; msg: string } | null;

export function Share() {
  const [entries, setEntries, persisted] = useLocalStorage<Entry[]>("yml:shares", []);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [phrase, setPhrase] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Status>(null);

  const composeText = (e: { name: string; message: string; phrase: string }) =>
    [e.phrase && `«${e.phrase}»`, e.message, e.name && `— ${e.name}`, "#يا_مال_العز"].filter(Boolean).join("\n");

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    const m = message.trim();
    if (m.length < 5) {
      setStatus({ tone: "error", msg: "رسالة الوفاء مطلوبة. اكتب بضع كلمات على الأقل." });
      return;
    }
    setBusy(true);
    const entry: Entry = {
      id: `e${Date.now()}`,
      name: name.trim(),
      message: m,
      phrase: phrase.trim(),
      createdAt: new Date().toISOString(),
      remote: false,
    };

    let remoteOk = false;
    let remoteFailed = false;
    if (REMOTE_SAVE_ENABLED) {
      try {
        await saveShare({ name: entry.name, message: entry.message, phrase: entry.phrase });
        remoteOk = true;
      } catch {
        remoteFailed = true;
      }
    }
    entry.remote = remoteOk;
    setEntries((p) => [entry, ...p]);

    if (remoteOk) {
      setStatus({ tone: "ok", msg: "وصلت مشاركتك وحُفظت في قاعدة البيانات، ونسخة منها على جهازك. شكرًا لك." });
    } else if (remoteFailed) {
      setStatus({ tone: "warn", msg: "تعذّر الوصول إلى قاعدة البيانات، فحُفظت مشاركتك على جهازك فقط ولم تُرسل. أعد المحاولة لاحقًا." });
    } else {
      setStatus({
        tone: "warn",
        msg: persisted
          ? "حُفظت مشاركتك على هذا الجهاز فقط. لم يُفعَّل الحفظ المركزي بعد، ولذلك لا تصل المشاركة إلى أي جهة ولا يراها الآخرون."
          : "المتصفح لا يسمح بالحفظ المحلي، فلن تبقى المشاركة بعد إغلاق الصفحة. انسخ نصها للاحتفاظ به.",
      });
    }
    setMessage("");
    setPhrase("");
    setName("");
    setBusy(false);
  };

  const share = async (e: { name: string; message: string; phrase: string }) => {
    const text = composeText(e);
    if (navigator.share) {
      try {
        await navigator.share({ title: "يا مال العز", text });
        return;
      } catch {
        /* أُلغيت المشاركة — ننتقل للنسخ */
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      setStatus({ tone: "ok", msg: "نُسخ النص. يمكنك لصقه ومشاركته أينما شئت." });
    } catch {
      window.prompt("انسخ النص:", text);
    }
  };

  const previewName = name.trim();
  const previewMsg = message.trim() || "ستظهر هنا رسالة وفائك كما ستُشارَك...";

  return (
    <section id="share" className="relative overflow-hidden bg-gradient-to-b from-night via-forest to-night py-24 sm:py-32">
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="شاركنا الفخر"
          title="لفخرك مكانٌ هنا"
          description="اكتب رسالة وفاء وعبارة وطنية، وشاهدها تتحول إلى بطاقة جاهزة للمشاركة."
        />

        {/* حالة الحفظ — صريحة وواضحة */}
        <Reveal className="mx-auto mt-10 max-w-3xl">
          <div
            className={cn(
              "flex items-start gap-3 rounded-2xl border px-5 py-4 text-sm leading-relaxed sm:text-base",
              REMOTE_SAVE_ENABLED ? "border-saudi-bright/60 bg-saudi/30" : "border-gold/40 bg-gold/10"
            )}
          >
            <span className={cn("mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full", REMOTE_SAVE_ENABLED ? "bg-emerald-400" : "bg-gold")} />
            <p className="text-ivory/85">
              <b className="text-gold-light">حالة الحفظ: </b>
              {REMOTE_SAVE_ENABLED
                ? "الحفظ المركزي مُفعّل؛ تُرسل مشاركتك إلى قاعدة البيانات."
                : "الحفظ المركزي غير مُفعّل حاليًا. تُحفظ مشاركتك على جهازك فقط داخل المتصفح، ولا تُرسل إلى أي جهة."}
            </p>
          </div>
        </Reveal>

        <div className="mt-12 grid items-start gap-10 lg:grid-cols-2 lg:gap-14">
          {/* النموذج */}
          <Reveal>
            <form onSubmit={submit} className="rounded-3xl border border-gold/30 bg-night/60 p-6 backdrop-blur sm:p-8">
              <label htmlFor="s-name" className="block text-sm text-ivory/70">
                الاسم <span className="text-ivory/40">(اختياري)</span>
              </label>
              <input
                id="s-name"
                value={name}
                maxLength={40}
                onChange={(e) => setName(e.target.value)}
                placeholder="اتركه فارغًا لتبقى المشاركة بلا اسم"
                className="mt-2 w-full rounded-xl border border-ivory/15 bg-white/5 px-4 py-3 text-ivory placeholder:text-ivory/30 focus:border-gold focus:outline-none"
              />

              <label htmlFor="s-msg" className="mt-6 block text-sm text-ivory/70">
                رسالة الوفاء <span className="text-gold">*</span>
              </label>
              <textarea
                id="s-msg"
                value={message}
                rows={5}
                maxLength={400}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="ماذا تقول لجنود الوطن؟"
                className="mt-2 w-full resize-none rounded-xl border border-ivory/15 bg-white/5 px-4 py-3 leading-loose text-ivory placeholder:text-ivory/30 focus:border-gold focus:outline-none"
              />

              <label htmlFor="s-phrase" className="mt-6 block text-sm text-ivory/70">
                عبارة وطنية
              </label>
              <input
                id="s-phrase"
                value={phrase}
                maxLength={80}
                onChange={(e) => setPhrase(e.target.value)}
                placeholder="اكتب عبارتك أو اختر من الاقتراحات"
                className="mt-2 w-full rounded-xl border border-ivory/15 bg-white/5 px-4 py-3 text-ivory placeholder:text-ivory/30 focus:border-gold focus:outline-none"
              />
              <div className="mt-3 flex flex-wrap gap-2">
                {PHRASES.map((p) => (
                  <button
                    type="button"
                    key={p}
                    onClick={() => setPhrase(p)}
                    className={cn(
                      "rounded-full border px-3.5 py-1.5 text-xs transition-colors sm:text-sm",
                      phrase === p ? "border-gold bg-gold/20 text-gold-light" : "border-ivory/15 text-ivory/65 hover:border-gold/50"
                    )}
                  >
                    {p}
                  </button>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-full bg-gold-gradient px-8 py-3.5 font-semibold text-night transition-transform hover:-translate-y-0.5 disabled:opacity-60"
                >
                  {busy ? "جارٍ الحفظ..." : "احفظ مشاركتي"}
                </button>
                <button
                  type="button"
                  onClick={() => message.trim() && share({ name: previewName, message: message.trim(), phrase: phrase.trim() })}
                  disabled={!message.trim()}
                  className="rounded-full border border-gold/50 px-7 py-3.5 text-ivory transition-colors hover:bg-gold/10 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  شارك النص
                </button>
              </div>

              {status && (
                <p
                  role="status"
                  className={cn(
                    "pop-in mt-5 rounded-xl border px-4 py-3 text-sm leading-relaxed",
                    status.tone === "ok" && "border-saudi-bright/50 bg-saudi/30 text-ivory/90",
                    status.tone === "warn" && "border-gold/40 bg-gold/10 text-ivory/90",
                    status.tone === "error" && "border-red-400/40 bg-red-900/20 text-red-100"
                  )}
                >
                  {status.msg}
                </p>
              )}
            </form>
          </Reveal>

          {/* معاينة البطاقة */}
          <Reveal delay={0.15} className="lg:sticky lg:top-24">
            <p className="mb-3 text-sm text-ivory/50">معاينة البطاقة</p>
            <div className="relative isolate aspect-[4/5] overflow-hidden rounded-3xl border border-gold/50 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] sm:aspect-[5/4] lg:aspect-[4/4.2]">
              <img src={img("border.jpg")} alt="" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover" />
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/80 to-night/40" />
              <div className="absolute inset-3 -z-10 rounded-2xl border border-gold/30" />
              <div className="flex h-full flex-col items-center justify-between p-8 text-center sm:p-10">
                <p className="font-display text-3xl text-gold-gradient">يا مال العز</p>
                <div>
                  {phrase.trim() && <p className="font-display text-2xl leading-relaxed text-gold-light sm:text-3xl">«{phrase.trim()}»</p>}
                  <Ornament className="my-4" />
                  <p className={cn("font-serif text-xl leading-[2] sm:text-2xl", message.trim() ? "text-ivory" : "text-ivory/40")}>{previewMsg}</p>
                </div>
                <p className="text-sm text-gold-light">{previewName ? `— ${previewName}` : "— من قلبٍ يعتز بحماة الوطن"}</p>
              </div>
            </div>
          </Reveal>
        </div>

        {entries.length > 0 && (
          <div className="mx-auto mt-16 max-w-3xl">
            <h3 className="font-display text-3xl text-gold-light">مشاركاتك</h3>
            <p className="mt-1 text-sm text-ivory/50">محفوظة في هذا المتصفح، ولا يراها غيرك.</p>
            <ul className="mt-6 space-y-4">
              {entries.map((e) => (
                <li key={e.id} className="pop-in rounded-2xl border border-ivory/15 bg-white/[0.03] p-5">
                  {e.phrase && <p className="font-display text-xl text-gold-light">«{e.phrase}»</p>}
                  <p className="mt-2 font-serif text-lg leading-loose text-ivory/90">{e.message}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ivory/55">
                    <span>{e.name ? `— ${e.name}` : "— بلا اسم"}</span>
                    <span className={e.remote ? "text-emerald-300" : "text-gold/80"}>{e.remote ? "أُرسلت للخادم" : "على جهازك فقط"}</span>
                    <span className="ms-auto flex gap-4">
                      <button onClick={() => share(e)} className="hover:text-gold-light">مشاركة</button>
                      <button onClick={() => setEntries((p) => p.filter((x) => x.id !== e.id))} className="hover:text-red-300">حذف</button>
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
