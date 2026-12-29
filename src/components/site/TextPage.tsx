/** A page of plain text: title, one line under it, then sections */
export default function TextPage({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <article className="max-w-2xl leading-relaxed [&_a]:font-medium [&_a]:text-[#156A98] [&_a]:underline [&_h2]:mt-8 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-slate-900 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-5 [&_p+p]:mt-3 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
      <h1 className="mb-3 text-3xl font-bold text-slate-900">{title}</h1>
      <p className="mb-6 text-lg">{intro}</p>
      {children}
    </article>
  );
}
