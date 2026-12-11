import { useEffect } from "react";
import "./MotionEnhancements.css";
export default function MotionEnhancements() {
 useEffect(() => {
  if (!("IntersectionObserver" in window)) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const sections = Array.from(document.querySelectorAll<HTMLElement>("main section, .genie-footer"));
  const motionObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    entry.target.classList.toggle("pg-motion-offscreen", !entry.isIntersecting);
  }), {rootMargin: "120px 0px"});
  sections.forEach(section => motionObserver.observe(section));
  const els = Array.from(document.querySelectorAll<HTMLElement>("main .section-head, main .pg-final-content, main .pg-footer-top"));
  const observer = new IntersectionObserver(entries => {
   entries.forEach(entry => {
    if(entry.isIntersecting){entry.target.classList.add("pg-motion-is-visible");observer.unobserve(entry.target);}
   });
  }, { threshold: .12 });
  els.forEach(el => { el.classList.add("pg-motion-reveal"); observer.observe(el); });
  return () => { observer.disconnect(); motionObserver.disconnect(); sections.forEach(el => el.classList.remove("pg-motion-offscreen")); els.forEach(el => el.classList.remove("pg-motion-reveal", "pg-motion-is-visible")); };
 }, []);
 return null;
}
