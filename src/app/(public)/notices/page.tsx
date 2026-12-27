"use client";
import { useNotices } from "@/lib/notices";

export default function NoticesPage() {
  const { notices, failed } = useNotices();
  return (
    <div className="mx-auto max-w-3xl px-4 pb-24 pt-8">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Notices</h1>
      {failed ? (
        <p className="text-sm text-rose-600">Could not load the notices. Please refresh the page.</p>
      ) : !notices ? (
        <div className="h-24 animate-pulse rounded-2xl bg-gray-100" />
      ) : notices.length === 0 ? (
        <p className="text-sm text-gray-500">There are no notices right now.</p>
      ) : (
        <ul className="space-y-4">
          {notices.map((n) => (
            <li key={n.id} className="rounded-2xl border border-gray-200 bg-white p-5">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-semibold text-gray-900">{n.title}</h2>
                <time dateTime={n.createdAt} className="whitespace-nowrap text-xs text-gray-500">
                  {new Date(n.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka" })}
                </time>
              </div>
              <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-gray-700">{n.message}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
