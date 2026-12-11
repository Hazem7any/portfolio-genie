import { useEffect, useState } from "react";
import "./SplashScreen.css";

type SplashScreenProps = {
  onComplete: () => void;
  onPrepare: () => void;
};

const stars = Array.from({ length: 20 }, (_, index) => ({
  left: `${8 + ((index * 37) % 85)}%`,
  top: `${9 + ((index * 53) % 80)}%`,
  delay: `${(index % 7) * -0.7}s`,
  duration: `${4 + (index % 4)}s`,
}));

export default function SplashScreen({ onComplete, onPrepare }: SplashScreenProps) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let secondFrame = 0;
    let prepareTimer = 0;
    let revealTimer = 0;
    const frame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => {
        prepareTimer = window.setTimeout(onPrepare, reducedMotion ? 0 : 540);
        revealTimer = window.setTimeout(() => setExiting(true), reducedMotion ? 150 : 900);
      });
    });
    return () => { cancelAnimationFrame(frame); cancelAnimationFrame(secondFrame); clearTimeout(prepareTimer); clearTimeout(revealTimer); };
  }, [onPrepare]);

  useEffect(() => {
    if (!exiting) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finishTimer = window.setTimeout(onComplete, reducedMotion ? 180 : 450);
    return () => window.clearTimeout(finishTimer);
  }, [exiting, onComplete]);

  return (
    <div
      className={`genie-splash ${exiting ? "genie-splash--exit" : ""}`}
      role="status"
      aria-live="polite"
      aria-label="Portfolio Genie is opening"
    >
      <div className="genie-splash__panel genie-splash__panel--left" aria-hidden="true" />
      <div className="genie-splash__panel genie-splash__panel--right" aria-hidden="true" />

      <div className="genie-splash__scene" aria-hidden="true">
        <div className="genie-splash__light genie-splash__light--violet" />
        <div className="genie-splash__light genie-splash__light--cyan" />
        <div className="genie-splash__light genie-splash__light--pink" />
        <div className="genie-splash__beam genie-splash__beam--one" />
        <div className="genie-splash__beam genie-splash__beam--two" />
        <div className="genie-splash__orbit genie-splash__orbit--one" />
        <div className="genie-splash__orbit genie-splash__orbit--two" />
        <div className="genie-splash__orbit genie-splash__orbit--three" />
        {stars.map((star, index) => (
          <span
            className="genie-splash__star"
            key={index}
            style={{
              left: star.left,
              top: star.top,
              animationDelay: star.delay,
              animationDuration: star.duration,
            }}
          />
        ))}
      </div>

      <div className="genie-splash__content">
        <div className="genie-splash__emblem" aria-hidden="true">
          <span className="genie-splash__emblem-ring" />
          <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M50 7 L59 39 L92 50 L59 61 L50 93 L41 61 L8 50 L41 39 Z" fill="url(#genie-splash-gold)" />
            <path d="M80 8 L83 18 L93 21 L83 24 L80 34 L77 24 L67 21 L77 18 Z" fill="#BDA9FF" />
            <defs>
              <linearGradient id="genie-splash-gold" x1="8" y1="7" x2="92" y2="93">
                <stop stopColor="#FFFFFF" />
                <stop offset="0.43" stopColor="#DCCBFF" />
                <stop offset="1" stopColor="#79DFFF" />
              </linearGradient>
            </defs>
          </svg>
        </div>
        <div className="genie-splash__eyebrow">THE FUTURE OF YOUR PORTFOLIO</div>
        <div className="genie-splash__title">Portfolio<span>Genie</span></div>
        <p className="genie-splash__tagline">Your story deserves to stand out</p>
        <div className="genie-splash__loading" aria-hidden="true"><span /></div>
        <div className="genie-splash__footnote">CRAFTED TO INSPIRE</div>
      </div>


    </div>
  );
}
