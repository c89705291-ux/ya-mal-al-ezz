import { useEffect, useState } from "react";
import { collection, deleteDoc, doc, getDocs, limit, query } from "firebase/firestore";
import { adminLogin, adminLogout, watchAdmin } from "../lib/admin";
import { db, FIREBASE_ENABLED } from "../lib/firebase";

type Kind = "shares" | "letters" | "gallery";
type Item = { kind: Kind; id: string; text: string };

const KIND_NAMES: Record<Kind, string> = {
  shares: "مشاركة",
  letters: "رسالة",
  gallery: "مادة في المعرض",
};

export function AdminBar() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    if (!FIREBASE_ENABLED) return;
    return watchAdmin((ok) => setIsAdmin(ok));
  }, []);

  const load = async () => {
    if (!db) return;
    setLoading(true);
    try {
      const result: Item[] = [];
      for (const kind of ["shares", "letters", "gallery"] as Kind[]) {
        const snap = await getDocs(query(collection(db, kind), limit(100)));
        snap.docs.forEach((d) => {
          const v = d.data() as Record<string, unknown>;
          let text = "";
          if (kind === "gallery") text = String(v.title ?? "") + " — " + String(v.src ?? "");
          else if (kind === "shares") text = String(v.name ?? "") + ": " + String(v.message ?? "");
          else text = String(v.text ?? "");
          result.push({ kind, id: d.id, text });
        });
      }
      setItems(result);
    } catch {
      window.alert("تعذّر تحميل العناصر، تأكدي من تسجيل الدخول بحساب المشرفة.");
    }
    setLoading(false);
  };

  const toggle = async () => {
    const next = !open;
    setOpen(next);
    if (next) await load();
  };

  const remove = async (it: Item) => {
    if (!db) return;
    if (!window.confirm("حذف هذه المادة نهائيًا؟")) return;
    try {
      await deleteDoc(doc(db, it.kind, it.id));
      setItems((p) => p.filter((x) => !(x.kind === it.kind && x.id === it.id)));
    } catch {
      window.alert("تعذّر الحذف، تأكدي من تسجيل الدخول بحساب المشرفة.");
    }
  };

  const login = async () => {
    setBusy(true);
    try {
      await adminLogin();
    } catch {
      /* أُلغي تسجيل الدخول */
    }
    setBusy(false);
  };

  if (!FIREBASE_ENABLED) return null;

  if (!isAdmin) {
    return (
      <div className="mx-auto mt-6 max-w-7xl text-center text-sm text-ivory/50">
        <button onClick={() => void login()} disabled={busy} className="hover:text-gold-light disabled:opacity-50">
          {busy ? "جارٍ الدخول..." : "دخول المشرفة"}
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto mt-6 max-w-7xl text-center text-sm text-ivory/70">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <span className="text-gold-light">أنتِ مسجلة كمشرفة</span>
        <button onClick={() => void toggle()} className="rounded-full border border-gold/40 px-4 py-1 hover:text-gold-light">
          {open ? "إخفاء لوحة الحذف" : "لوحة الحذف"}
        </button>
        <button onClick={() => void adminLogout()} className="rounded-full border border-gold/40 px-4 py-1 hover:text-gold-light">
          خروج
        </button>
      </div>

      {open && (
        <div className="mt-4 space-y-2 text-right">
          {loading && <p>جارٍ التحميل...</p>}
          {!loading && items.length === 0 && <p>لا توجد عناصر.</p>}
          {items.map((it) => (
            <div key={it.kind + it.id} className="flex items-start gap-3 rounded-xl border border-gold/20 p-3">
              <button onClick={() => void remove(it)} className="shrink-0 rounded-full border border-red-400/50 px-3 py-1 text-red-300 hover:bg-red-500/10">
                🗑 حذف
              </button>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-gold-light">{KIND_NAMES[it.kind]}</p>
                <p className="line-clamp-2 break-all text-ivory/80">{it.text}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
