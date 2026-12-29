import {NextRequest,NextResponse} from "next/server";
import {cookieName,deviceCookie} from "./lib/config";
// Runs before every page. It only checks that this browser has a sign-in cookie: asking the API here made every
// tap wait for the database before anything could show. The cookie itself is checked by the API on every data
// request; an old one gets 401 and the page goes to sign-in (src/lib/session-end.ts). Pages hold no data themselves.

/** Open to everyone, signed in or not. The app never links to the app/(site) ones: they are there for Google. */
const OPEN=["/login","/register/customer","/about","/contact","/coverage-area","/how-to-order","/privacy-policy",
  "/robots.txt","/sitemap.xml","/favicon.ico","/Logo.png","/manifest.json","/sw.js","/og-image.jpg"];

export function proxy(req:NextRequest){
  const path=req.nextUrl.pathname;
  if(OPEN.includes(path) || path.startsWith("/api/") || path.startsWith("/_next/") || path.startsWith("/icons/"))
    return NextResponse.next();
  // app/(site)/welcome is only shown under the normal addresses below
  if(path==="/welcome" || path.startsWith("/welcome/")){
    const url=req.nextUrl.clone(); url.pathname=path.slice("/welcome".length) || "/";
    return NextResponse.redirect(url,308);
  }
  if(req.cookies.get(cookieName)?.value) return NextResponse.next();
  // New visitors and Google: public pages without prices at the same addresses (home, product list, product).
  // A browser that signed in before belongs to a customer, who goes straight to sign-in.
  if(!req.cookies.has(deviceCookie) && (path==="/" || /^\/products(\/[^/]+)?$/.test(path))){
    const url=req.nextUrl.clone(); url.pathname="/welcome"+(path==="/"?"":path);
    return NextResponse.rewrite(url);
  }
  // e.g. the invoice barcode opened /orders/0012 while signed out: come back there after signing in
  const login=new URL("/login",req.url);
  if(path!=="/") login.searchParams.set("next",path+req.nextUrl.search);
  return NextResponse.redirect(login);
}
