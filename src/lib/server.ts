import "server-only";
import {cookies} from "next/headers";
import {redirect} from "next/navigation";
import {backend,cookieName} from "./config";
import type {Views} from "./views";
async function read(path:string){
  const token=(await cookies()).get(cookieName)?.value;
  if(!token) redirect("/login");
  const response=await fetch(backend+"/api/"+path,{cache:"no-store",headers:{authorization:"Bearer "+token}});
  if(response.status===401) redirect("/login");
  if(!response.ok) throw new Error("Medixo API request failed ("+response.status+")");
  return response;
}
export async function view<K extends keyof Views>(key:K,args:Record<string,string>={}):Promise<Views[K]>{
  const response=await read("views/"+key+"?"+new URLSearchParams(args));
  return JSON.parse(await response.text(),(key,value)=>
    typeof value==="string" && /^(createdAt|updatedAt|orderDate|deliveryDate|purchaseDate|timestamp)$/.test(key) ? new Date(value) : value);
}
