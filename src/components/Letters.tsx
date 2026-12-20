import { useEffect, useMemo, useState, type FormEvent } from "react";
import { REMOTE_SAVE_ENABLED } from "../config";
import { LETTER_KINDS, SEED_LETTERS, type Letter, type LetterKind } from "../data/content";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { fetchApprovedLetters, saveLetter } from "../lib/remote";
import { cn } from "../utils/cn";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

const MAX = 280;

const kindStyle: Record<LetterKind, string> = {
  thanks: "border-ivory/15 bg-white/[0.03]",
  respect: "border-gold/40 bg-gradient-to-br from-gold/15 to-transparent",
  dua: "border-saudi-bright/40 bg-gradient-to-br from-saudi/40 to-forest/60",
};

export function Letters() {
  const [mine, setMine, persisted] = useLocalStorage<Letter[]>("yml:letters", []);
  const [filter, setFilter] = useState<"all" | LetterKind>("all");
  const [kind, setKind] = useState<LetterKind>("thanks");
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  const [remote, setRemote] = useState<Letter[]>([]);
  const [busy, setBusy] = useState(false);

  // الرسائل المعتمدة من الزوار الآخرين (إن كان Firebase مفعّلًا)
  useEffect(() => {
    if (!REMOTE_SAVE_ENABLED) return;
    let alive = true;
    fetchApprovedLetters()
      .then((r) => alive && setRemote(r))
      .catch(() => {
        /* نكتفي بالرسائل المحلية */
      });
    return () => {
      alive = false;
    };
  }, []);

  const all = useMemo(() => {
    const mineIds = new Set(mine.map((m) => m.id));
    return [...mine, ...remote.filter((r) => !mineIds.has(r.id)), ...SEED_LETTERS];
  }, [mine, remote]);
  const shown = filter === "all" ? all : all.filter((l) => l.kind === filter);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const clean = text.trim();
    if (clean.length < 10) {
      setStatus({ ok: false, msg: "اكتب رسالة لا تقل عن ١٠ أحرف حتى تصل المعنى." });
      return;
    }
    const from = name.trim() ? `من ${name.trim()}` : "من زائر كريم";
    const letter: Letter = { id: `u${Date.now()}`, kind, text: clean, from, mine: true };

    let remoteOk = false;
    if (REMOTE_SAVE_ENABLED) {
      setBusy(true);
      try {
        letter.id = await saveLetter({ kind, text: clean, from });
        remoteOk = true;
      } catch {
        /* نحفظها محليًا فقط */
      }
      setBusy(false);
    }

    setMine((p) => [letter, ...p]);
    setText("");
    setName("");
    setFilter("all");
    setStatus({
      ok: true,
      msg: remoteOk
        ? "وصلت رسالتك وأُضيفت إلى جدارك. ستظهر لبقية الزوار بعد مراجعتها."
        : REMOTE_SAVE_ENABLED
          ? "تعذّر الوصول إلى قاعدة البيانات، فحُفظت رسالتك على هذا الجهاز فقط ولم تُرسل."
          : persisted
            ? "أُضيفت رسالتك إلى الجدار. هي محفوظة على هذا الجهاز فقط، ولا يراها زوار آخرون."
            : "أُضيفت رسالتك لهذه الجلسة فقط، فالمتصفح لا يسمح بالحفظ.",
    });
  };

  return (
    <section id="letters" className="relative overflow-hidden bg-forest py-24 sm:py-32">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(11,93,59,0.45),transparent_55%)]" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="رسالة وفاء"
          title="كلماتٌ تصل إلى من يستحقونها"
          description="رسائل شكر وتقدير ودعاء من القلب. اختر نوعها، أو اكتب رسالتك الخاصة وأضفها إلى الجدار."
        />

        <div className="mt-14 grid gap-10 lg:grid-cols-[1fr_22rem] lg:items-start xl:grid-cols-[1fr_24rem]">
          <div>
            <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label="تصفية الرسائل">
              {[{ id: "all", label: "الكل", glyph: "" }, ...LETTER_KINDS].map((k) => (
                <button
                  key={k.id}
                  role="tab"
                  aria-selected={filter === k.id}
                  onClick={() => setFilter(k.id as "all" | LetterKind)}
                  className={cn(
                    "rounded-full border px-5 py-2 text-sm transition-all",
                    filter === k.id ? "border-gold bg-gold text-night" : "border-ivory/20 text-ivory/75 hover:border-gold/60"
                  )}
                >
                  {k.glyph && <span className="me-1.5">{k.glyph}</span>}
                  {k.label}
                </button>
              ))}
              <span className="ms-auto self-center text-sm text-ivory/50">{shown.length} رسالة</span>
            </div>

            <div className="columns-1 gap-5 md:columns-2">
              {shown.map((l, i) => {
                const k = LETTER_KINDS.find((x) => x.id === l.kind)!;
                return (
                  <article
                    key={l.id}
                    className={cn(
                      "pop-in mb-5 break-inside-avoid rounded-2xl border p-6 transition-transform duration-500 hover:-translate-y-1",
                      kindStyle[l.kind]
                    )}
                    style={{ animationDelay: `${Math.min(i, 6) * 60}ms` }}
                  >
                    <div className="mb-3 flex items-center justify-between text-gold">
                      <span className="font-display text-3xl leading-none">{k.glyph}</span>
                      <span className="rounded-full border border-gold/30 px-3 py-0.5 text-xs">{k.label}</span>
                    </div>
                    <p
                      className={cn(
                        "leading-[2.1] text-ivory/90",
                        l.kind === "dua" ? "font-display text-xl" : "font-serif text-xl"
                      )}
                    >
                      {l.text}
                    </p>
                    <footer className="mt-4 flex items-center justify-between text-sm text-gold-light/80">
                      <span>{l.from}</span>
                      {l.mine && (
                        <button
                          onClick={() => setMine((p) => p.filter((x) => x.id !== l.id))}
                          className="text-xs text-ivory/50 underline-offset-4 hover:text-ivory hover:underline"
                        >
                          حذف رسالتي
                        </button>
                      )}
                    </footer>
                  </article>
                );
              })}
            </div>
          </div>

          <Reveal className="lg:sticky lg:top-24">
            <form onSubmit={submit} className="rounded-3xl border border-gold/35 bg-night/70 p-6 shadow-2xl backdrop-blur sm:p-7">
              <h3 className="font-display text-3xl text-gold-light">اكتب رسالتك</h3>
              <p className="mt-1 text-sm text-ivory/60">بضع كلمات صادقة تكفي.</p>

              <fieldset className="mt-5">
                <legend className="mb-2 text-sm text-ivory/70">نوع الرسالة</legend>
                <div className="grid grid-cols-3 gap-2">
                  {LETTER_KINDS.map((k) => (
                    <label
                      key={k.id}
                      className={cn(
                        "cursor-pointer rounded-xl border py-2.5 text-center text-sm transition-colors",
                        kind === k.id ? "border-gold bg-gold/15 text-gold-light" : "border-ivory/15 text-ivory/70 hover:border-gold/40"
                      )}
                    >
                      <input type="radio" name="kind" className="sr-only" checked={kind === k.id} onChange={() => setKind(k.id)} />
                      {k.glyph} {k.label}
                    </label>
                  ))}
                </div>
              </fieldset>

              <label className="mt-5 block text-sm text-ivory/70" htmlFor="l-name">
                الاسم (اختياري)
              </label>
              <input
                id="l-name"
                value={name}
                maxLength={30}
                onChange={(e) => setName(e.target.value)}
                placeholder="اتركه فارغًا إن شئت"
                className="mt-2 w-full rounded-xl border border-ivory/15 bg-white/5 px-4 py-3 text-ivory placeholder:text-ivory/30 focus:border-gold focus:outline-none"
              />

              <label className="mt-5 block text-sm text-ivory/70" htmlFor="l-text">
                رسالتك
              </label>
              <textarea
                id="l-text"
                value={text}
                maxLength={MAX}
                rows={5}
                onChange={(e) => setText(e.target.value)}
                placeholder="اكتب كلمة شكر أو دعاءً لجنود الوطن..."
                className="mt-2 w-full resize-none rounded-xl border border-ivory/15 bg-white/5 px-4 py-3 leading-loose text-ivory placeholder:text-ivory/30 focus:border-gold focus:outline-none"
              />
              <div className="mt-1 text-end text-xs text-ivory/40">
                {text.length} / {MAX}
              </div>

              <button
                type="submit"
                disabled={busy}
                className="mt-4 w-full rounded-full bg-gold-gradient py-3.5 font-semibold text-night transition-transform hover:-translate-y-0.5 disabled:opacity-60"
              >
                {busy ? "جارٍ الإرسال..." : "أضف رسالتي إلى الجدار"}
              </button>

              {status && (
                <p
                  role="status"
                  className={cn("mt-4 rounded-xl border px-4 py-3 text-sm leading-relaxed", status.ok ? "border-saudi-bright/50 bg-saudi/30 text-ivory/90" : "border-red-400/40 bg-red-900/20 text-red-100")}
                >
                  {status.msg}
                </p>
              )}
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
