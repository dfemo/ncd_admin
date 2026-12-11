"use client";

import { useCallback, useEffect, useState } from "react";
import { api, errorMessage } from "./api";

type State<T> = { key: string | null; data: T | null; error: string | null };

/** Loads `path` (skips when null) and exposes data, error and a reload function. Keeps the previous data while reloading. */
export function useApi<T>(path: string | null) {
  const [tick, setTick] = useState(0);
  const key = path ? `${path}#${tick}` : null;
  const [state, setState] = useState<State<T>>({ key: null, data: null, error: null });

  useEffect(() => {
    if (!path || !key) return;
    const ctrl = new AbortController();
    api<T>(path, { signal: ctrl.signal })
      .then((data) => setState({ key, data, error: null }))
      .catch((e) => {
        if ((e as Error).name !== "AbortError") setState((s) => ({ key, data: s.data, error: errorMessage(e) }));
      });
    return () => ctrl.abort();
  }, [path, key]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  const setData = useCallback((data: T) => setState((s) => ({ ...s, data })), []);
  return {
    data: state.data,
    error: state.key === key ? state.error : null,
    loading: !!key && state.key !== key,
    setData,
    reload,
  };
}
