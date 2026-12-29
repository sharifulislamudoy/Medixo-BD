import type { Metadata } from "next";
import AppProviders from "@/components/AppProviders";

export const metadata: Metadata = {
  title: "Login",
  description: "Sign in to your Medixo shop account to order medicine, track deliveries and see your statement.",
  alternates: { canonical: "/login" },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <AppProviders>{children}</AppProviders>;
}
