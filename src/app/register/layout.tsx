import type { Metadata } from "next";
import AppProviders from "@/components/AppProviders";

export const metadata: Metadata = {
  title: "Open a shop account",
  description: "Register your pharmacy or medicine shop with Medixo and order medicine at wholesale price.",
  alternates: { canonical: "/register/customer" },
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return <AppProviders>{children}</AppProviders>;
}
