
import HomeHeroSection from "./HomeHeroSection";
import HomeHeroSection2 from "./HomeHeroSection2";
import HomeHeroSection3 from "./HomeHeroSection3";
import HomeHeroSection4 from "./HomeHeroSection4";
import Alumni from "./Alumni";

const Home = () => {
  return (
    <main className="min-h-screen bg-white">

      {/* Landing page */}
      <HomeHeroSection />

      {/* Featured courses */}
      <HomeHeroSection3 />

      {/* Why choose our institution */}
      <HomeHeroSection2 />

      {/* Alumni and student reviews */}
      <Alumni />

      {/* Learning journey and call to action */}
      <HomeHeroSection4 />

    </main>
  );
};

export default Home;
