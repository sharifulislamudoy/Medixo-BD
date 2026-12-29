// The public pages: what Google and people without an account see. They are not linked from inside the app,
// and load none of its code (session, bag), so they open fast.
import Link from "next/link";
import { FACEBOOK_URL } from "@/lib/site";

const LINKS = [
  ["/products", "Medicines"],
  ["/about", "About us"],
  ["/how-to-order", "How to order"],
  ["/coverage-area", "Coverage area"],
  ["/contact", "Contact"],
] as const;

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-700">
      <header className="border-b border-slate-200">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3">
          <Link href="/" className="flex items-center gap-2" aria-label="Medixo home">
            <img src="/Logo.png" alt="" width={54} height={36} className="h-9 w-auto" />
            <span className="text-xl font-bold text-[#156A98]">Medixo</span>
          </Link>
          <Link href="/login" className="ml-auto rounded-lg bg-[#0B7A70] px-4 py-2 text-sm font-semibold text-white md:order-last md:ml-0">
            Sign in
          </Link>
          <nav aria-label="Main" className="flex w-full flex-wrap gap-x-5 gap-y-2 text-sm font-medium md:ml-auto md:w-auto">
            {LINKS.map(([href, name]) => (
              <Link key={href} href={href} className="py-1 hover:text-[#0B7A70]">{name}</Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 md:py-12">{children}</main>
      <footer className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto flex max-w-6xl flex-wrap gap-x-5 gap-y-2 px-4 py-6 text-sm">
          <span className="font-semibold text-slate-900">Medixo</span>
          {LINKS.map(([href, name]) => <Link key={href} href={href} className="hover:underline">{name}</Link>)}
          <Link href="/privacy-policy" className="hover:underline">Privacy policy</Link>
          <Link href="/register/customer" className="hover:underline">Open a shop account</Link>
          {FACEBOOK_URL && <a href={FACEBOOK_URL} rel="me noopener" target="_blank" className="hover:underline">Facebook</a>}
        </div>
      </footer>
    </div>
  );
}
