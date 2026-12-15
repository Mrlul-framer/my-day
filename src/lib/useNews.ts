import { useCallback, useEffect, useState } from "react";
import type { NewsPayload } from "./types";

const CACHE_KEY = "myday-news-cache-v1";

export type NewsState = {
  status: "loading" | "ready" | "error";
  payload: NewsPayload | null;
  stale: boolean;
};

function readCache(): NewsPayload | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as NewsPayload;
    return Array.isArray(parsed.articles) && parsed.articles.length > 0 ? parsed : null;
  } catch {
    return null;
  }
}

function writeCache(payload: NewsPayload) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    return;
  }
}

export function useNews() {
  const [state, setState] = useState<NewsState>({
    status: "loading",
    payload: null,
    stale: false,
  });

  const load = useCallback(async (refresh = false) => {
    setState((current) => ({ ...current, status: "loading" }));
    let failed: NewsPayload | null = null;
    try {
      const response = await fetch(refresh ? "/api/news?refresh=1" : "/api/news");
      if (!response.ok) throw new Error(`Request failed with ${response.status}`);
      const payload = (await response.json()) as NewsPayload;
      if (payload.articles.length > 0) {
        writeCache(payload);
        setState({ status: "ready", payload, stale: false });
        return;
      }
      failed = payload;
    } catch {
      failed = null;
    }
    const cached = readCache();
    if (cached) {
      setState({
        status: "ready",
        payload: { ...cached, errors: failed?.errors ?? cached.errors },
        stale: true,
      });
      return;
    }
    setState({ status: "error", payload: failed, stale: false });
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { state, reload: load };
}
