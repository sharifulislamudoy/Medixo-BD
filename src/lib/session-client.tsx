"use client";
import {dropPush} from "./push";
import {endSession} from "./session-end";
import {createContext,useContext,useEffect,useState} from "react";
type Session = {user:{id:string; name:string; email:string; role:string; phone?:string; shopName?:string|null}};
type State = {data:Session|null; status:"loading"|"authenticated"|"unauthenticated"};
const Context=createContext<State>({data:null,status:"loading"});

// How often a signed-in page re-checks its session. When an admin changes the password,
// all sessions are deleted on the server, and the next check signs this browser out.
const SESSION_CHECK_MS=30_000;

export function SessionProvider({children}:{children:React.ReactNode}){
  const [state,setState]=useState<State>({data:null,status:"loading"});
  useEffect(()=>{
    let active=true;
    // Pages open without waiting for this check (src/proxy.ts only looks for the cookie); an old cookie ends here.
    fetch("/api/auth/me",{cache:"no-store"}).then(async r=>{
      if(r.ok) return r.json();
      if(r.status===401) void endSession((await r.json().catch(()=>null))?.message);
      return null;
    }).then(data=>{
      if(active)setState({data,status:data?"authenticated":"unauthenticated"});
    }).catch(()=>{if(active)setState({data:null,status:"unauthenticated"})});
    return ()=>{active=false};
  },[]);

  // Only while signed in: re-check on a timer and whenever the tab becomes visible again.
  useEffect(()=>{
    if(state.status!=="authenticated") return;
    let ended=false;
    const check=async()=>{
      if(ended || document.visibilityState==="hidden") return;
      try{
        const r=await fetch("/api/auth/me",{cache:"no-store"});
        if(r.status===401 && !ended){
          ended=true;
          // One device per account: the server says when this one was replaced by a sign-in elsewhere.
          const body=await r.json().catch(()=>null);
          void endSession(body?.message);
        }
      }catch{/* offline: try again on the next tick */}
    };
    const timer=setInterval(check,SESSION_CHECK_MS);
    const onVisible=()=>{if(document.visibilityState==="visible") check();};
    document.addEventListener("visibilitychange",onVisible);
    window.addEventListener("focus",check);
    return ()=>{clearInterval(timer);document.removeEventListener("visibilitychange",onVisible);window.removeEventListener("focus",check);};
  },[state.status]);

  return <Context.Provider value={state}>{children}</Context.Provider>;
}
export function useSession(){return useContext(Context)}
export async function signOut(options?:{callbackUrl?:string}){
  const r=await fetch("/api/auth/logout",{method:"POST"});
  if(!r.ok) return;
  await dropPush();
  location.replace(options?.callbackUrl || "/login");
}
export function Logout(){return <button onClick={()=>signOut()} className="cursor-pointer underline">Sign out</button>}
