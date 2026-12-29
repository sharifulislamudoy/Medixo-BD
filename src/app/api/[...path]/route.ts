import {NextRequest, NextResponse} from "next/server";
import {backend,cookieName,deviceCookie,role} from "@/lib/config";
type Context={params:Promise<{path:string[]}>};
async function forward(req:NextRequest,{params}:Context){
  const parts=(await params).path;
  if(parts.some(p=>!p || p==="." || p===".." || /[/\\?#]/.test(p))) return new Response(null,{status:400});
  const path=parts.join("/");
  const origin=req.headers.get("origin");
  if(req.method!=="GET" && origin && new URL(origin).host!==req.headers.get("host")) return new Response(null,{status:403});
  if(path.startsWith("register") && path!=="register") return new Response(null,{status:404});
  const token=req.cookies.get(cookieName)?.value;
  const headers=new Headers({"content-type":"application/json"});
  if(token) headers.set("authorization","Bearer "+token);
  let body=req.method==="GET"?undefined:await req.text();
  const login=path==="auth/login" && req.method==="POST";
  // Sign-in history (Reports > Session analytics): which device, browser and address signs in.
  // The device id is a random value this browser keeps for a year; it tells one phone from another.
  const knownDevice=req.cookies.get(deviceCookie)?.value;
  const deviceId=knownDevice && /^[A-Za-z0-9-]{8,64}$/.test(knownDevice)?knownDevice:crypto.randomUUID();
  if(login){
    const ip=(req.headers.get("x-forwarded-for")||req.headers.get("x-real-ip")||"").split(",")[0].trim();
    if(ip) headers.set("x-client-ip",ip);
    const ua=req.headers.get("user-agent");
    if(ua) headers.set("x-client-ua",ua);
    try {body=JSON.stringify({...JSON.parse(body || "{}"),role,deviceId})}
    catch{return Response.json({error:"Invalid login form"},{status:400})}
  }
  let res:Response;
  try{
    res=await fetch(backend+"/api/"+parts.map(encodeURIComponent).join("/")+req.nextUrl.search,{method:req.method,body,headers,cache:"no-store",redirect:"error"});
  }catch(e){
    // The API was not reached. The reason (e.g. ECONNREFUSED, ENOTFOUND) tells a wrong BACKEND_URL from an API that is down.
    const cause=(e as {cause?:{code?:string;message?:string}}).cause;
    console.error("API not reached",backend,e);
    return Response.json({message:"Medixo service is unavailable. Please try again.",reason:cause?.code||cause?.message||"unknown"},{status:503});
  }
  if(login && res.ok){
    const out=NextResponse.json({ok:true});
    out.cookies.set(deviceCookie,deviceId,{httpOnly:true,sameSite:"lax",path:"/",secure:req.nextUrl.protocol==="https:",maxAge:31536000});
    out.cookies.set(cookieName,(await res.json()).token,{httpOnly:true,sameSite:"lax",path:"/",secure:req.nextUrl.protocol==="https:",maxAge:604800});
    return out;
  }
  const out=new NextResponse(res.status===204?null:await res.arrayBuffer(),{status:res.status,headers:{"content-type":res.headers.get("content-type")||"application/json","cache-control":"no-store"}});
  if(path==="auth/logout") out.cookies.delete(cookieName);
  return out;
}
export {forward as GET,forward as POST,forward as PUT,forward as PATCH,forward as DELETE};
