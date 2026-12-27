"use client";

export default function LoadFailed({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="mx-auto max-w-7xl px-4 py-10 text-center text-gray-600">
      <p className="mb-3">Could not load this. Check your internet connection.</p>
      <button onClick={onRetry} className="rounded-lg bg-[#0F9D8F] px-5 py-2 font-medium text-white hover:bg-[#0c8478]">
        Try again
      </button>
    </div>
  );
}
