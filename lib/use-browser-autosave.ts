"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useBrowserAutosave<T>(key: string, initialValue: T) {
  const current = useRef(initialValue);
  const [value, setValue] = useState(initialValue);
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">("loading");

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const stored = window.localStorage.getItem(key);
        if (stored !== null) {
          current.current = JSON.parse(stored) as T;
          setValue(current.current);
        }
        setStatus("ready");
      } catch {
        setStatus("unavailable");
      }
    });
    return () => { cancelled = true; };
  }, [key]);

  const update = useCallback((change: (previous: T) => T) => {
    const next = change(current.current);
    current.current = next;
    setValue(next);
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
      setStatus("ready");
    } catch {
      setStatus("unavailable");
    }
  }, [key]);

  return { value, current, update, status };
}
