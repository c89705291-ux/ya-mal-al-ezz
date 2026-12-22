import { useEffect, useState } from "react";
import { adminLogin, adminLogout, watchAdmin } from "../lib/admin";
import { FIREBASE_ENABLED } from "../lib/firebase";

export function AdminBar() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!FIREBASE_ENABLED) return;
    return watchAdmin((ok, u) => {
      setIsAdmin(ok);
      setEmail(u?.email ?? null);
    });
  }, []);

  if (!FIREBASE_ENABLED) return null;

  const login = async () => {
    setBusy(true);
    try {
      await adminLogin();
    } catch {
      /* أُلغي تسجيل الدخول */
    }
    setBusy(false);
  };

  return (
    <div className="mx-auto mt-6 max-w-7xl text-center text-sm text-ivory/50">
      {isAdmin ? (
        <div className="flex flex-wrap items-center justify-center gap-3">
          <span className="text-gold-light">أنتِ مسجلة كمشرفة</span>
          <button onClick={() => void adminLogout()} className="rounded-full border border-gold/40 px-4 py-1 hover:text-gold-light">خروج</button>
        </div>
      ) : (
        <button onClick={() => void login()} disabled={busy} className="hover:text-gold-light disabled:opacity-50">
          {busy ? "جارٍ الدخول..." : "دخول المشرفة"}
        </button>
      )}
    </div>
  );
}

export { useIsAdmin } from "../lib/admin";
