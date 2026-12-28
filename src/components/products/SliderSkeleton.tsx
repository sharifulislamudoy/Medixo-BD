/** Empty cards of the same size as ProductSliderWrapper's, so nothing jumps when the products arrive */
export default function SliderSkeleton() {
  return (
    <div aria-hidden className="flex gap-2.5 overflow-hidden pb-7 sm:gap-4">
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={i} className="w-[calc((100%-1.25rem)/2.35)] shrink-0 animate-pulse overflow-hidden rounded-lg bg-white shadow-md sm:w-52 lg:w-56">
          <div className="aspect-square bg-gray-200" />
          <div className="space-y-2 p-2 md:p-3">
            <div className="h-4 w-3/4 rounded bg-gray-200" />
            <div className="h-3 w-1/2 rounded bg-gray-200" />
            <div className="h-3 w-1/3 rounded bg-gray-200" />
            <div className="h-5 w-1/3 rounded bg-gray-200" />
            <div className="h-7 rounded bg-gray-200 md:h-9" />
          </div>
        </div>
      ))}
    </div>
  );
}
