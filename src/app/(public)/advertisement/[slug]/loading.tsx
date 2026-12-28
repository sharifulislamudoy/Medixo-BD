export default function Loading() {
  return (
    <div aria-hidden className="mx-auto max-w-4xl animate-pulse px-4 py-8">
      <div className="mb-6 h-9 w-2/3 rounded bg-gray-200" />
      <div className="mb-6 h-64 rounded-xl bg-gray-200 md:h-96" />
      <div className="h-4 w-full rounded bg-gray-200" />
    </div>
  );
}
