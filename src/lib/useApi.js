"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";


export function useApi(path, { query, enabled = true } = {}) {
  const [state, setState] = useState({ key: null, data: null, error: "" });
  const [tick, setTick] = useState(0);
  const key = JSON.stringify([path, query ?? null, tick]);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    api(path, { query })
      .then((data) => !cancelled && setState({ key, data, error: "" }))
      .catch((err) => !cancelled && setState({ key, data: null, error: err.message }));
    return () => {
      cancelled = true;
    };
  }, [key, enabled]); 

  const loading = enabled && state.key !== key;
  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { data: state.data, loading, error: loading ? "" : state.error, reload };
}