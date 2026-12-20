import { useCallback, useEffect, useRef, useState } from "react";

/** حالة محفوظة في localStorage مع حماية من الأخطاء (التصفح الخاص، الامتلاء...). */
export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });
  const [persisted, setPersisted] = useState(true);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      setPersisted(true);
    } catch {
      setPersisted(false);
    }
  }, [key, value]);

  const set = useCallback((v: T | ((p: T) => T)) => setValue(v), []);
  return [value, set, persisted] as const;
}
