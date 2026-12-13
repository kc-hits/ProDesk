
import HeroSection from "../../components/home/HeroSection";
import GenresSection from "../../components/home/GenresSection";
import HowItWorks from "../../components/home/HowItWorks";

const HomePage = () => {
  return (
    <div className="min-h-screen bg-[#08090d]">
      <HeroSection />
      <GenresSection />
      <HowItWorks />
    </div>
  );
};

export default HomePage;
