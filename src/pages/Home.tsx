import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import SphereHero from "../components/SphereHero";
import MotionTicker from "../components/MotionTicker";
import MotionEnhancements from "../components/MotionEnhancements";
import Features from "../components/Features";
import Steps from "../components/Steps";
import Themes from "../components/Themes";
import AiSection from "../components/AiSection";
import Cta from "../components/Cta";
import "../components/AuroraIntensity.css";

export default function Home() {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    if (hash === "#home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" });
  }, [hash]);

  return (
    <main>
      <MotionEnhancements />
      <div className="pg-first-fold">
        <SphereHero />
        <MotionTicker />
      </div>
      <Features />
      <Steps />
      <Themes />
      <AiSection />
      <Cta />
    </main>
  );
}
