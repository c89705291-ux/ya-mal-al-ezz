import { useMemo, useState } from "react";
import { QUIZ } from "../data/content";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { cn } from "../utils/cn";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

const LETTERS = ["أ", "ب", "ج", "د"];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function verdict(score: number, total: number) {
  const r = score / total;
  if (r === 1) return { title: "علامة كاملة!", text: "معرفتك بوطنك ومعاني حمايته تليق بالفخر الذي تحمله." };
  if (r >= 0.7) return { title: "أحسنت", text: "إلمامٌ جميل بوطنك وبقيمه، وما تحمله من تقدير لحماته." };
  if (r >= 0.4) return { title: "بداية طيبة", text: "في كل سؤال معنى جديد عن الوطن. أعد المحاولة وستعرف أكثر." };
  return { title: "لا بأس", text: "كل معرفة بالوطن تبدأ باهتمام. جرّب مرة أخرى لتكتشف المزيد." };
}

export function Quiz() {
  const [round, setRound] = useState(0);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [best, setBest] = useLocalStorage<number>("yml:quiz-best", 0);
  const [copied, setCopied] = useState(false);

  // خلط الخيارات في كل جولة جديدة
  const questions = useMemo(
    () =>
      QUIZ.map((q) => {
        const opts = shuffle(q.options.map((text, i) => ({ text, correct: i === q.answer })));
        return { ...q, opts };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [round]
  );

  const total = questions.length;
  const q = questions[index];
  const answered = picked !== null;

  const choose = (i: number) => {
    if (answered) return;
    setPicked(i);
    if (q.opts[i].correct) setScore((s) => s + 1);
  };

  const next = () => {
    if (index + 1 >= total) {
      setDone(true);
      setBest((b) => Math.max(b, score));
    } else {
      setIndex((i) => i + 1);
      setPicked(null);
    }
  };

  const restart = () => {
    setRound((r) => r + 1);
    setIndex(0);
    setPicked(null);
    setScore(0);
    setDone(false);
    setCopied(false);
  };

  const copyResult = async () => {
    const msg = `أجبتُ على ${score} من ${total} في المسابقة الوطنية «يا مال العز» — عزّ الوطن برجاله.. وفخره بحماته.`;
    try {
      await navigator.clipboard.writeText(msg);
      setCopied(true);
    } catch {
      window.prompt("انسخ نتيجتك:", msg);
    }
  };

  const v = verdict(score, total);
  const circ = 2 * Math.PI * 52;

  return (
    <section id="quiz" className="relative overflow-hidden bg-night py-24 sm:py-32">
      <div className="star-pattern pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute inset-x-0 top-1/3 mx-auto h-[28rem] max-w-3xl rounded-full bg-saudi/25 blur-[140px]" />

      <div className="relative mx-auto max-w-4xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="المسابقة الوطنية"
          title="كم تعرف عن وطنك وحماته؟"
          description={`${total} أسئلة عن الوطن وقيمه ومعاني حمايته. لا تحتاج إلى معلومات خاصة، يكفيك حبّ هذه الأرض.`}
        />

        <Reveal delay={0.1} className="mt-12">
          <div className="overflow-hidden rounded-[2rem] border border-gold/40 bg-gradient-to-b from-forest/90 to-night/90 shadow-[0_30px_100px_-30px_rgba(0,0,0,0.9)] backdrop-blur">
            {!done ? (
              <div className="p-6 sm:p-10" key={`${round}-${index}`}>
                <div className="flex items-center justify-between text-sm text-ivory/60">
                  <span>
                    السؤال <b className="text-gold-light">{index + 1}</b> من {total}
                  </span>
                  <span>النقاط: <b className="text-gold-light">{score}</b></span>
                </div>
                <div className="mt-3 flex gap-1.5" aria-hidden>
                  {questions.map((_, i) => (
                    <span key={i} className={cn("h-1 flex-1 rounded-full transition-colors duration-500", i < index ? "bg-gold" : i === index ? "bg-gold-light" : "bg-ivory/15")} />
                  ))}
                </div>

                <h3 className="pop-in mt-8 font-serif text-2xl leading-[1.9] text-ivory sm:text-4xl">{q.q}</h3>

                <ul className="mt-8 grid gap-3">
                  {q.opts.map((o, i) => {
                    const isPicked = picked === i;
                    const state = !answered ? "idle" : o.correct ? "right" : isPicked ? "wrong" : "dim";
                    return (
                      <li key={i}>
                        <button
                          onClick={() => choose(i)}
                          disabled={answered}
                          className={cn(
                            "pop-in flex w-full items-center gap-4 rounded-2xl border px-4 py-4 text-start text-lg transition-all duration-300 sm:px-6",
                            state === "idle" && "border-ivory/15 bg-white/[0.03] hover:-translate-y-0.5 hover:border-gold/60 hover:bg-gold/10",
                            state === "right" && "border-saudi-bright bg-saudi/60 text-ivory",
                            state === "wrong" && "border-red-400/60 bg-red-900/30 text-ivory",
                            state === "dim" && "border-ivory/10 text-ivory/40"
                          )}
                          style={{ animationDelay: `${i * 70}ms` }}
                        >
                          <span
                            className={cn(
                              "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-display text-lg",
                              state === "right" ? "border-gold-light bg-gold text-night" : "border-gold/40 text-gold"
                            )}
                          >
                            {state === "right" ? "✓" : state === "wrong" ? "✕" : LETTERS[i]}
                          </span>
                          <span className="leading-relaxed">{o.text}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-6 min-h-[5.5rem]" aria-live="polite">
                  {answered && (
                    <div className="pop-in flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-base leading-loose text-ivory/80">
                        <b className={q.opts[picked!].correct ? "text-gold-light" : "text-red-200"}>
                          {q.opts[picked!].correct ? "إجابة صحيحة. " : "إجابة غير صحيحة. "}
                        </b>
                        {q.note}
                      </p>
                      <button
                        onClick={next}
                        className="shrink-0 rounded-full bg-gold-gradient px-8 py-3 font-semibold text-night transition-transform hover:-translate-y-0.5"
                      >
                        {index + 1 >= total ? "اعرض النتيجة" : "السؤال التالي"}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="pop-in flex flex-col items-center px-6 py-14 text-center sm:px-10">
                <div className="relative h-44 w-44">
                  <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                    <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(245,240,225,0.1)" strokeWidth="6" />
                    <circle
                      cx="60"
                      cy="60"
                      r="52"
                      fill="none"
                      stroke="#c8a24c"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={circ}
                      strokeDashoffset={circ * (1 - score / total)}
                      style={{ transition: "stroke-dashoffset 1.5s ease-out" }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-display text-6xl text-gold-gradient">{score}</span>
                    <span className="text-sm text-ivory/60">من {total}</span>
                  </div>
                </div>
                <h3 className="mt-6 font-display text-5xl text-gold-light">{v.title}</h3>
                <p className="mt-3 max-w-md font-serif text-xl leading-loose text-ivory/85">{v.text}</p>
                <p className="mt-2 text-sm text-ivory/50">أفضل نتيجة لك على هذا الجهاز: {Math.max(best, score)} من {total}</p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <button onClick={restart} className="rounded-full bg-gold-gradient px-8 py-3 font-semibold text-night transition-transform hover:-translate-y-0.5">
                    أعد المسابقة
                  </button>
                  <button onClick={copyResult} className="rounded-full border border-gold/50 px-8 py-3 text-ivory transition-colors hover:bg-gold/10">
                    {copied ? "تم نسخ نتيجتك ✓" : "انسخ نتيجتك"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
