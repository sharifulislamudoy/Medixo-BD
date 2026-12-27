import HeroSection from "@/components/HeroSection";
import PromotionModalViewer from "@/components/PromotionModalViewer";
import HomeFeed from "@/components/home/HomeFeed";

// No data is read here, so the page itself is ready-made and opens at once; each part loads its own data.
export default function Home() {
  return (
    <div>
      <PromotionModalViewer />
      <HeroSection />
      <HomeFeed />
    </div>
  );
}
