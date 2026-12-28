import {NextRequest,NextResponse} from "next/server";
import {cookieName} from "./lib/config";
// Runs before every page. It only checks that this browser has a sign-in cookie: asking the API here made every
// tap wait for the database before anything could show. The cookie itself is checked by the API on every data
// request; an old one gets 401 and the page goes to sign-in (src/lib/session-end.ts). Pages hold no data themselves.
export function proxy(req:NextRequest){
  const path=req.nextUrl.pathname;
  if(path==="/login" || path==="/register/customer" || path.startsWith("/api/") || path.startsWith("/_next/") ||
    ["/favicon.ico","/Logo.png","/manifest.json","/sw.js","/og-image.jpg"].includes(path) || path.startsWith("/icons/"))
    return NextResponse.next();
  if(req.cookies.get(cookieName)?.value) return NextResponse.next();
  // e.g. the invoice barcode opened /orders/0012 while signed out: come back there after signing in
  const login=new URL("/login",req.url);
  if(path!=="/") login.searchParams.set("next",path+req.nextUrl.search);
  return NextResponse.redirect(login);
}
