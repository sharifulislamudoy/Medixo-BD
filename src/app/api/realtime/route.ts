// The browser asks here for a ticket to open the live connection (new notifications).
// The session cookie stays httpOnly: only this server reads it and talks to the backend.
// The backend answers { ticket, url } with the Cloudflare realtime worker's address
// (backend env REALTIME_URL); 503 = live updates not set up (the bell then checks on a timer).
import {NextRequest} from "next/server";
import {backend,cookieName} from "@/lib/config";

export async function POST(req:NextRequest){
  const origin=req.headers.get("origin");
  if(origin && new URL(origin).host!==req.headers.get("host")) return new Response(null,{status:403});
  const token=req.cookies.get(cookieName)?.value;
  if(!token) return Response.json({error:"Unauthorized"},{status:401});
  try{
    const res=await fetch(backend+"/api/notifications/socket-ticket",{method:"POST",headers:{authorization:"Bearer "+token},cache:"no-store"});
    if(!res.ok) return new Response(null,{status:res.status});
    const {ticket,url}=await res.json();
    return Response.json({ticket,url},{headers:{"cache-control":"no-store"}});
  }catch{
    return Response.json({error:"Live updates are not available"},{status:503});
  }
}
