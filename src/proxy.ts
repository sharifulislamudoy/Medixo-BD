import {NextRequest,NextResponse} from "next/server";
import {backend,cookieName,role} from "./lib/config";
export async function proxy(req:NextRequest){
  const path=req.nextUrl.pathname;
  if(path==="/login" || path==="/register/customer" || path.startsWith("/api/") || path.startsWith("/_next/") ||
    ["/favicon.ico","/Logo.png","/manifest.json","/sw.js","/og-image.jpg"].includes(path) || path.startsWith("/icons/"))
    return NextResponse.next();
  const token=req.cookies.get(cookieName)?.value;
  if(token){
    const res=await fetch(backend+"/api/auth/me",{cache:"no-store",headers:{authorization:"Bearer "+token}});
    if(res.ok && (await res.json()).user.role===role) return NextResponse.next();
    if(res.status>=500) return new NextResponse("Medixo service is unavailable",{status:503});
  }
  // e.g. the invoice barcode opened /orders/0012 while signed out: come back there after signing in
  const login=new URL("/login",req.url);
  if(path!=="/") login.searchParams.set("next",path+req.nextUrl.search);
  const res=NextResponse.redirect(login);
  res.cookies.delete(cookieName);
  return res;
}
