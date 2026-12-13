import MarqueeSection from "@/components/MarqueeSection";
import Navbar from "@/components/Navbar";
import ReviewModal from "@/components/ReviewModal";
import WhatsAppButton from "@/components/WhatsAppButton";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ReviewModal />
      <MarqueeSection />
      <Navbar />
      {children}
      <WhatsAppButton />
    </>
  );
}
