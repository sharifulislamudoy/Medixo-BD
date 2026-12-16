// The browser asks here for a one-time ticket to open the live socket (new notifications).
// The session cookie stays httpOnly: only this server reads it and talks to the backend.
// SOCKET_URL: the backend's public address as the browser can reach it. Leave it empty when
// BACKEND_URL is already public (e.g. https://api.example.com); set it when BACKEND_URL is a
// private address the browser cannot open.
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
    const {ticket}=await res.json();
    return Response.json({ticket,url:process.env.SOCKET_URL || backend},{headers:{"cache-control":"no-store"}});
  }catch{
    return Response.json({error:"Live updates are not available"},{status:503});
  }
}
