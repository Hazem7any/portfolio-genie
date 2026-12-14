import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Preview from "../components/Preview";
import { initPortfolio } from "./portfolioScript";
import previewCss from "../components/Preview.css?raw";
import type { PortfolioData } from "../types/portfolio";
import type { Lang, Text } from "../data/text";

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function renderPortfolioBody(data: PortfolioData, labels: Text["builder"]["preview"], lang: Lang, includeIntro = false) {
  return renderToStaticMarkup(createElement(Preview, { data, labels, lang, showIntro: includeIntro }));
}

export function renderPreviewSnapshot(data: PortfolioData, labels: Text["builder"]["preview"], lang: Lang) {
  const assets: Record<string, string> = {};
  const assetKeys = new Map<string,string>();
  const token = (value: string | undefined, key: string) => {
    const input = value?.trim();
    const match = input?.match(/^data:(?:image\/(?:jpeg|png|webp)|application\/pdf);base64,/i);
    if (!input || !match) return value;
    const previous = assetKeys.get(input);
    if (previous) return previous;
    const marker = match[0] + "PG_ASSET_" + key;
    assetKeys.set(input, marker);
    assets[marker] = input;
    return marker;
  };
  const profile = {...data.profile, avatar:token(data.profile.avatar,"avatar"), cvUrl:token(data.profile.cvUrl,"cv")};
  const projects = data.projects.map((project, index) => ({...project,
    image:token(project.image, "project_"+index+"_main"),
    images:project.images?.split(/\r?\n|,(?=\s*https?:\/\/)/i).map((value, i)=>token(value, "project_"+index+"_"+i)).join("\n")
  }));
  const html = renderPortfolioBody({...data, profile, projects},labels,lang);
  for (const marker of Object.keys(assets)) if (!html.includes(marker)) delete assets[marker];
  return {html,assets,lang};
}

// The iframe and the exported download use exactly the same HTML generator.
export function renderPortfolioHtml(data: PortfolioData, labels: Text["builder"]["preview"], lang: Lang, includeIntro = true): string {
  const body = renderPortfolioBody(data, labels, lang, includeIntro);
  const name = data.profile.name.trim() || "Portfolio";
  return `<!doctype html>
<html lang="${lang}" dir="${lang === "ar" ? "rtl" : "ltr"}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="color-scheme" content="light dark" />
<meta name="description" content="${escapeHtml((data.about.trim() || name + ' portfolio').slice(0, 160))}" />
<title>${escapeHtml(name)} — Portfolio</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;800&family=Inter:wght@400;600;700;800&display=swap" rel="stylesheet" media="print" onload="this.media='all'" />
<style>
html { scroll-behavior: smooth; }
/* The exported page scrolls at the document level, not on .preview.
   These colors are copied from the selected portfolio's active palette below. */
html { scrollbar-width: thin; scrollbar-color: var(--pg-scroll-accent, #888) var(--pg-scroll-track, #f7f7f7); }
body { margin: 0; }
html::-webkit-scrollbar, body::-webkit-scrollbar { width: 9px; height: 9px; }
html::-webkit-scrollbar-track, body::-webkit-scrollbar-track { background: var(--pg-scroll-track, #f7f7f7); }
html::-webkit-scrollbar-thumb, body::-webkit-scrollbar-thumb { background: linear-gradient(180deg, var(--pg-scroll-accent, #888), var(--pg-scroll-accent-2, #aaa)); border-radius: 20px; border: 2px solid var(--pg-scroll-track, #f7f7f7); }
html::-webkit-scrollbar-thumb:hover, body::-webkit-scrollbar-thumb:hover { background: var(--pg-scroll-accent-2, #aaa); }
${previewCss}
.preview { min-height: 100vh; }
</style>
</head>
<body>
${body}
<script>
const pgInitialize = (${initPortfolio.toString()});
let pgDispose = pgInitialize(document.querySelector(".preview"), window.parent === window);
// The theme palette lives on .preview; the actual scrollbar belongs to <html>.
// Keep the two synchronized for both the downloaded page and live iframe preview.
let pgScrollbarObserver;
function pgSyncScrollbarPalette() {
  const portfolio = document.querySelector(".preview.mp-portfolio");
  if (!portfolio) return;
  const palette = getComputedStyle(portfolio);
  const target = document.documentElement.style;
  target.setProperty("--pg-scroll-accent", palette.getPropertyValue("--mp-accent").trim());
  target.setProperty("--pg-scroll-accent-2", palette.getPropertyValue("--mp-accent-2").trim());
  target.setProperty("--pg-scroll-track", palette.getPropertyValue("--mp-bg").trim());
}
function pgWatchScrollbarPalette() {
  if (pgScrollbarObserver) pgScrollbarObserver.disconnect();
  const portfolio = document.querySelector(".preview.mp-portfolio");
  if (!portfolio) return;
  pgScrollbarObserver = new MutationObserver(pgSyncScrollbarPalette);
  pgScrollbarObserver.observe(portfolio, { attributes: true, attributeFilter: ["data-theme", "data-mode"] });
  pgSyncScrollbarPalette();
}
pgWatchScrollbarPalette();
// The opening animation is only for a visitor opening the finished portfolio.
// Builder's live preview stays immediately interactive and keeps its section lock.
if (window.parent === window) {
  const intro = document.querySelector("[data-portfolio-intro]");
  if (intro) {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let done = false;
    let finishTimer;
    const closeIntro = () => {
      if (done) return;
      done = true;
      clearTimeout(finishTimer);
      intro.classList.add("mp-intro--leaving");
      intro.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      window.setTimeout(() => intro.remove(), reduced ? 160 : 780);
    };
    document.body.style.overflow = "hidden";
    intro.classList.add("mp-intro--visible");
    intro.setAttribute("aria-hidden", "false");
    const skip = intro.querySelector("[data-intro-skip]");
    if (skip) skip.addEventListener("click", closeIntro, { once: true });
    finishTimer = window.setTimeout(closeIntro, reduced ? 350 : 1650);
  }
}
if (window.parent !== window) {
  // A single persistent section lock is the source of truth for builder navigation.
  // Never restore an obsolete pixel position after the live DOM is replaced.
  let activeSection = "pv-top";
  let lastNavigation = "";
  let lastNavigationAt = 0;
  let syncFrame = 0;
  const previewAssets = Object.create(null);
  function normalizedSection(id) {
    if (typeof id !== "string") return null;
    if (/^pv-(?:top|about|skills|projects|experience|contact)$/.test(id)) return id;
    if (id === "project:last" || /^project:[a-zA-Z0-9_-]+$/.test(id)) return "pv-projects";
    return null;
  }
  function previewScroller() {
    const root = document.querySelector(".preview");
    const style = root && getComputedStyle(root);
    const rootScrolls = root && root.scrollHeight > root.clientHeight + 4 &&
      style && /^(auto|scroll)$/.test(style.overflowY);
    return rootScrolls ? root : (document.scrollingElement || document.documentElement);
  }
  function navigatePreview(id, smooth) {
    const section = normalizedSection(id);
    if (!section) return false;
    const target = document.getElementById(section);
    if (!target) return false;
    const scroller = previewScroller();
    const rootScrolls = scroller.classList && scroller.classList.contains("preview");
    const header = document.querySelector(".mp-nav");
    const headerOffset = header ? Math.min(95, header.getBoundingClientRect().height + 12) : 85;
    const y = section === "pv-top" ? 0 :
      target.getBoundingClientRect().top - (rootScrolls ? scroller.getBoundingClientRect().top : 0) + scroller.scrollTop - headerOffset;
    const max = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scroller.scrollTo({ top: Math.max(0, Math.min(max, y)), behavior: smooth && !reduced ? "smooth" : "instant" });
    return true;
  }
  function lockToCurrentSection(smooth) {
    cancelAnimationFrame(syncFrame);
    const section = activeSection;
    syncFrame = requestAnimationFrame(() => {
      if (section === activeSection) navigatePreview(section, smooth);
    });
  }
  window.addEventListener("message", function(event) {
    if (event.source !== window.parent || !event.data || !String(event.data.type).startsWith("portfolio-preview-")) return;
    if (event.data.type === "portfolio-preview-navigate") {
      const section = normalizedSection(event.data.target);
      if (!section) return;
      const now = performance.now();
      // Slider dragging / typing can dispatch many events for the same section.
      const repeated = section === lastNavigation && now - lastNavigationAt < 650;
      lastNavigation = section;
      lastNavigationAt = now;
      activeSection = section;
      lockToCurrentSection(!repeated);
    }
    if (event.data.type === "portfolio-preview-update") {
      const oldRoot = document.querySelector(".preview");
      if (!oldRoot || typeof event.data.html !== "string") return;
      const nextDoc = new DOMParser().parseFromString(event.data.html, "text/html");
      const nextRoot = nextDoc.querySelector(".preview");
      if (!nextRoot) return;
      if (event.data.assets && typeof event.data.assets === "object") {
        for (const [key,value] of Object.entries(event.data.assets)) {
          if (typeof value === "string") previewAssets[key] = value;
        }
      }
      const used = new Set();
      for (const node of nextDoc.querySelectorAll("[src], [href]")) {
        for (const attr of ["src", "href"]) {
          const value = node.getAttribute(attr);
          if (value && Object.prototype.hasOwnProperty.call(previewAssets, value)) {
            used.add(value); node.setAttribute(attr, previewAssets[value]);
          }
        }
      }
      for (const key of Object.keys(previewAssets)) if (!used.has(key)) delete previewAssets[key];
      if (event.data.lang === "ar" || event.data.lang === "en") {
        document.documentElement.lang = event.data.lang;
        document.documentElement.dir = event.data.lang === "ar" ? "rtl" : "ltr";
      }
      const oldTheme = oldRoot.getAttribute("data-theme");
      if (oldTheme === nextRoot.getAttribute("data-theme")) nextRoot.setAttribute("data-mode", oldRoot.getAttribute("data-mode") || "light");
      if (pgDispose) pgDispose();
      const importedRoot = document.importNode(nextRoot, true);
      // Reuse matching decoded images so editing text does not repeatedly reload them.
      const oldImages = Array.from(oldRoot.querySelectorAll("img"));
      for (const image of importedRoot.querySelectorAll("img")) {
        const index = oldImages.findIndex(old => old.getAttribute("src") === image.getAttribute("src") && old.className === image.className);
        if (index < 0) continue;
        const [old] = oldImages.splice(index, 1);
        for (const attr of Array.from(old.attributes)) if (!image.hasAttribute(attr.name)) old.removeAttribute(attr.name);
        for (const attr of Array.from(image.attributes)) if (old.getAttribute(attr.name) !== attr.value) old.setAttribute(attr.name, attr.value);
        image.replaceWith(old);
      }
      oldRoot.replaceWith(importedRoot);
      const oldActions = document.querySelector("body > .mp-contact-shortcuts");
      const nextActions = nextDoc.querySelector("body > .mp-contact-shortcuts");
      if (oldActions) oldActions.remove();
      if (nextActions) document.body.appendChild(document.importNode(nextActions, true));
      pgDispose = pgInitialize(document.querySelector(".preview"), false);
      pgWatchScrollbarPalette();
      window.parent.postMessage({type:"portfolio-preview-updated",revision:event.data.revision},"*");
      // Re-anchor immediately after every update so expanding skill cards and
      // project screenshots cannot move the preview to Experience or Contact.
      navigatePreview(activeSection, false);
      lockToCurrentSection(false);
    }
  });
  window.parent.postMessage({type:"portfolio-preview-ready"}, "*");
}
</script>
</body>
</html>`;
}

export function downloadPortfolio(data: PortfolioData, labels: Text["builder"]["preview"], lang: Lang) {
  const file = new Blob([renderPortfolioHtml(data, labels, lang)], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "portfolio.html";
  document.body.appendChild(link);
  link.click();
  // Record the initiated export only; preview rendering and other exports do not count.
  // The browser cannot tell whether the user later cancels or saves the file.
  void fetch('/api/metrics/download', {method:'POST',credentials:'omit',keepalive:true,cache:'no-store'}).catch(()=>{});
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}
