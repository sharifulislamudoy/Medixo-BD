"use client";
// Special notices written by the office (Admin > Website > Notices)
import { useEffect, useState } from "react";

export type Notice = { id: string; title: string; message: string; createdAt: string; updatedAt: string };

/** null while loading */
export function useNotices(enabled = true) {
  const [notices, setNotices] = useState<Notice[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    fetch("/api/notices", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("notices " + r.status))))
      .then(setNotices)
      .catch((e) => {
        console.error(e);
        setFailed(true);
      });
  }, [enabled]);
  return { notices, failed };
}
