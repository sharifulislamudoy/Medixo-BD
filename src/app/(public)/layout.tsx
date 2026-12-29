import AppProviders from "@/components/AppProviders";
import MarqueeSection from "@/components/MarqueeSection";
import Navbar from "@/components/Navbar";
import NoticeBar from "@/components/NoticeBar";
import PushPrompt from "@/components/PushPrompt";
import ReviewModal from "@/components/ReviewModal";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppProviders>
      <ReviewModal />
      <MarqueeSection />
      <Navbar />
      <NoticeBar />
      <PushPrompt />
      {children}
    </AppProviders>
  );
}
