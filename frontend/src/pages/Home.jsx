import React from "react";
import TopPromoBar from "../components/v2/TopPromoBar";
import Header from "../components/v2/Header";
import Hero from "../components/v2/Hero";
import TrustBadges from "../components/v2/TrustBadges";
import ProductSection from "../components/v2/ProductSection";
import WhyAZ from "../components/v2/WhyAZ";
import Testimonials from "../components/v2/Testimonials";
import StatsStrip from "../components/v2/StatsStrip";
import FinalCTA from "../components/v2/FinalCTA";
import Footer from "../components/v2/Footer";
import FloatingWhatsApp from "../components/FloatingWhatsApp";

const Home = () => (
  <div className="min-h-screen bg-white dark:bg-stone-950 antialiased" data-testid="home-page">
    <TopPromoBar />
    <Header />
    <main>
      <Hero />
      <TrustBadges />
      <ProductSection />
      <WhyAZ />
      <Testimonials />
      <StatsStrip />
      <FinalCTA />
    </main>
    <Footer />
    <FloatingWhatsApp />
  </div>
);

export default Home;
