"use client";

import { SessionProvider } from "@/lib/session-client";
import Tracker from "./Tracker";

export default function SessionProviderWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SessionProvider>
    <Tracker />
    {children}
    </SessionProvider>;
}
