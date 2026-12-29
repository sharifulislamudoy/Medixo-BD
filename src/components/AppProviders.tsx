import CartProviderWrapper from "@/components/CartProviderWrapper";
import { InstallProvider } from "@/components/InstallApp";
import SessionProviderWrapper from "@/components/SessionProviderWrapper";

/** Everything the app itself needs (session, bag, install). The public pages in app/(site) work without it. */
export default function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <SessionProviderWrapper>
      <CartProviderWrapper>
        <InstallProvider>{children}</InstallProvider>
      </CartProviderWrapper>
    </SessionProviderWrapper>
  );
}
