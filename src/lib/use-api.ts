"use client";
// Reads a GET endpoint for a page, and remembers the last answer while the site is open.
// Coming back to a page shows the last answer at once and replaces it with a fresh one a moment later,
// so nobody waits for the same thing twice and prices still come from the server on every visit.
import { useCallback, useEffect, useState } from "react";
import { endSession } from "./session-end";

const answers = new Map<string, unknown>();
const running = new Map<string, Promise<unknown>>();

/** Fresh data from /api/<path>. Two callers at the same moment share one request. */
export function load<T>(path: string): Promise<T> {
  const current = running.get(path);
  if (current) return current as Promise<T>;
  const request = (async () => {
    const r = await fetch("/api/" + path, { cache: "no-store" });
    if (r.status === 401) void endSession((await r.json().catch(() => null))?.message);
    if (!r.ok) throw new Error(`${path}: ${r.status}`);
    const data = await r.json();
    answers.set(path, data);
    return data;
  })().finally(() => running.delete(path));
  running.set(path, request);
  return request as Promise<T>;
}

/** The last answer, if this path was read before */
export const lastAnswer = <T,>(path: string) => answers.get(path) as T | undefined;

/** `path` null = not needed (yet). `failed` is only true when there is nothing to show. */
export function useApi<T>(path: string | null): { data: T | undefined; failed: boolean; retry: () => void } {
  const [state, setState] = useState<{ path: string | null; data?: T; failed: boolean }>({ path: null, failed: false });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!path) return;
    let active = true;
    setState({ path, data: lastAnswer<T>(path), failed: false });
    load<T>(path)
      .then((data) => active && setState({ path, data, failed: false }))
      .catch(() => active && setState((s) => ({ ...s, failed: s.data === undefined })));
    return () => { active = false; };
  }, [path, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  // before the effect runs (first paint of a page) the last answer is already there
  const mine = state.path === path;
  return { data: mine ? state.data : path ? lastAnswer<T>(path) : undefined, failed: mine && state.failed, retry };
}
