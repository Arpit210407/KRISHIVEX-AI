import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import Features from "../components/Features";
import Stats from "../components/Stats";
import WhyChoose from "../components/WhyChoose";
import Footer from "../components/Footer";

function Home() {
  return (
    <div className="home-page">

      <Navbar />

      <main>

        <Hero />

        <Features />

        <Stats />

        <WhyChoose />

      </main>

      <Footer />

    </div>
  );
}

export default Home;