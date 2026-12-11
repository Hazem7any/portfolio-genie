import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { PortfolioData } from "../../types/portfolio";
import type { Lang, Text } from "../../data/text";
import { renderPortfolioHtml, renderPreviewSnapshot } from "../../utils/exportHtml";
import "./PreviewStudio.css";

type Device = "desktop" | "tablet" | "mobile";
const widths: Record<Device, number> = { desktop: 1280, tablet: 768, mobile: 390 };

type Props = { data: PortfolioData; labels: Text["builder"]["preview"]; lang: Lang; onDownload: () => void; focusSection?: string; focusNonce?: number };

export default function PreviewStudio({ data, labels, lang, onDownload, focusSection = "pv-top", focusNonce = 0 }: Props) {
  const ar = lang === "ar";
  const [device, setDevice] = useState<Device>("desktop");
  const [expanded, setExpanded] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [available, setAvailable] = useState(540);
  const [viewportHeight, setViewportHeight] = useState(480);
  const [snapshot, setSnapshot] = useState(() => renderPreviewSnapshot(data, labels, lang));
  const [initialDocument] = useState(() => renderPortfolioHtml(data, labels, lang, false));
  const [visible, setVisible] = useState(true);
  const iframe = useRef<HTMLIFrameElement | null>(null);
  const ready = useRef(false);
  const latest = useRef(snapshot);
  latest.current = snapshot;
  const updateRevision = useRef(0);
  const ackRevision = useRef(0);
  const retry = useRef<number | null>(null);
  const sentAssets = useRef<Record<string,string>>({});
  const attempts = useRef(0);
  const lastSent = useRef<typeof snapshot | null>(null);
  const setFrame = useCallback((node: HTMLIFrameElement | null) => {
    iframe.current = node;
    ready.current = false;
    lastSent.current = null;
    sentAssets.current = {};
    attempts.current = 0;
    if (retry.current !== null) {window.clearTimeout(retry.current); retry.current = null;}
  }, []);
  const sendUpdate = (force = false) => {
    if (!ready.current || (!force && lastSent.current === latest.current)) return;
    if (!force) attempts.current = 0;
    const current = latest.current;
    const assets = Object.fromEntries(Object.entries(current.assets).filter(([key,value])=>force || sentAssets.current[key] !== value));
    lastSent.current = current;
    sentAssets.current = current.assets;
    const revision = ++updateRevision.current;
    iframe.current?.contentWindow?.postMessage({type:"portfolio-preview-update",html:current.html,assets,lang:current.lang,revision},"*");
    if (retry.current !== null) window.clearTimeout(retry.current);
    retry.current = window.setTimeout(() => {
      if (ackRevision.current < revision && ready.current && attempts.current++ < 2) sendUpdate(true);
    }, 650);
  };
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (hidden || !visible) return;
    const timer = window.setTimeout(() => {
      const next = renderPreviewSnapshot(data, labels, lang);
      setSnapshot(previous => previous.html === next.html && previous.lang === next.lang && Object.keys(previous.assets).length === Object.keys(next.assets).length && Object.entries(next.assets).every(([key,value])=>previous.assets[key] === value) ? previous : next);
    }, 350);
    return () => clearTimeout(timer);
  }, [data, labels, lang, hidden, visible]);
  // Update and navigation have separate responsibilities. Navigation is an explicit
  // selection; content changes must never revert it to a previous scroll offset.
  const focusLatest = useRef({ section: focusSection, nonce: focusNonce });
  focusLatest.current = { section: focusSection, nonce: focusNonce };
  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (event.source !== iframe.current?.contentWindow) return;
      if (event.data?.type === "portfolio-preview-updated") {
        ackRevision.current = Math.max(ackRevision.current, Number(event.data.revision) || 0);
        if (retry.current !== null && ackRevision.current >= updateRevision.current) {
          window.clearTimeout(retry.current);
          retry.current = null;
        }
        return;
      }
      if (event.data?.type !== "portfolio-preview-ready") return;
      ready.current = true;
      sendUpdate();
      iframe.current?.contentWindow?.postMessage({ type: "portfolio-preview-navigate", target: focusLatest.current.section }, "*");
    };
    window.addEventListener("message", receive);
    return () => {
      window.removeEventListener("message", receive);
      if (retry.current !== null) window.clearTimeout(retry.current);
    };
  }, []);
  useEffect(() => {
    sendUpdate();
  }, [snapshot]);
  useEffect(() => {
    if (ready.current) iframe.current?.contentWindow?.postMessage({ type: "portfolio-preview-navigate", target: focusSection }, "*");
  }, [focusNonce, focusSection]);
  useEffect(() => {
    if (!stage.current) return;
    const visibility = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {rootMargin:"80px"});
    visibility.observe(stage.current);
    const observer = new ResizeObserver(([entry]) => {
      setAvailable(Math.max(200, entry.contentRect.width - 28));
      setViewportHeight(Math.max(230, entry.contentRect.height - 20));
    });
    observer.observe(stage.current);
    return () => {observer.disconnect(); visibility.disconnect();};
  }, [expanded, hidden]);
  useEffect(() => {
    if (!expanded) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") setExpanded(false); };
    window.addEventListener("keydown", onKeyDown);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKeyDown); document.body.style.overflow = previous; };
  }, [expanded]);

  const frameWidth = widths[device];
  const scale = useMemo(() => Math.min(1, available / frameWidth) * zoom, [available, frameWidth, zoom]);
  const scalePercent = Math.round(scale * 100);
  // Only the iframe owns vertical scrolling. Its visible surface exactly fits
  // the studio viewport, so there is no second nested scrollbar around it.
  const frameHeight = Math.ceil(viewportHeight / Math.max(scale, .01));
  const preview = (
    <aside className={`pg-studio ${expanded ? "pg-studio--expanded" : ""} ${hidden ? "pg-studio--hidden" : ""}`} aria-label={ar ? "معاينة البورتفوليو" : "Portfolio preview"}>
      {expanded && <button type="button" className="pg-studio__backdrop" aria-label={ar ? "إغلاق العرض المكبر" : "Close expanded preview"} onClick={() => setExpanded(false)}/>}
      <div className="pg-studio__panel">
        <div className="pg-studio__head">
          <div><span className="pg-studio__pulse"/><strong>{ar ? "معاينة حقيقية" : "Live portfolio preview"}</strong><small>{ar ? "نفس الملف النهائي عند التصدير" : "Exactly what your download contains"}</small></div>
          <div className="pg-studio__head-actions">
            <button type="button" onClick={() => setHidden(v => !v)}>{hidden ? (ar ? "إظهار" : "Show") : (ar ? "إخفاء" : "Hide")}</button>
            <button type="button" onClick={() => setExpanded(v => !v)}>{expanded ? (ar ? "تصغير" : "Minimize") : (ar ? "تكبير" : "Expand")}</button>
          </div>
        </div>
        {!hidden && <>
          <div className="pg-studio__toolbar">
            <div className="pg-studio__devices" role="group" aria-label={ar ? "حجم الشاشة" : "Screen size"}>
              {(["desktop", "tablet", "mobile"] as const).map(item => <button key={item} type="button" aria-pressed={device === item} onClick={() => {setDevice(item);setZoom(1);}} className={device === item ? "is-active" : ""}>{item === "desktop" ? "▣" : item === "tablet" ? "▯" : "▮"}<span>{item === "desktop" ? (ar ? "كمبيوتر" : "Desktop") : item === "tablet" ? (ar ? "تابلت" : "Tablet") : (ar ? "موبايل" : "Mobile")}</span></button>)}
            </div>
            <div className="pg-studio__zoom"><button type="button" title="Zoom out" aria-label="Zoom out" onClick={() => setZoom(v => Math.max(.55, +(v - .15).toFixed(2)))}>−</button><span>{scalePercent}%</span><button type="button" title="Zoom in" aria-label="Zoom in" onClick={() => setZoom(v => Math.min(1.6, +(v + .15).toFixed(2)))}>+</button><button type="button" onClick={() => setZoom(1)} className="pg-studio__fit">{ar ? "ملاءمة" : "Fit"}</button></div>
          </div>
          <div className="pg-studio__viewport" ref={stage}>
            <div className="pg-studio__browser" style={{width: frameWidth * scale, height: viewportHeight }}>
              <div className="pg-studio__frame" style={{width: frameWidth, height:frameHeight, transform:`scale(${scale})`}}>
                <iframe ref={setFrame} onLoad={() => { if (!ready.current) { ready.current = true; sendUpdate(); iframe.current?.contentWindow?.postMessage({type:"portfolio-preview-navigate",target:focusLatest.current.section},"*"); } }} title={ar ? "معاينة البورتفوليو الحقيقية" : "Real portfolio live preview"} srcDoc={initialDocument} sandbox="allow-scripts allow-downloads allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation" loading="eager" />
              </div>
            </div>
          </div>
          <div className="pg-studio__foot"><span>{frameWidth} px · {ar ? "تصميم متجاوب" : "Responsive view"}</span><button type="button" onClick={onDownload}>{ar ? "تصدير البورتفوليو" : "Download portfolio"} ↗</button></div>
        </>}
      </div>
    </aside>
  );
  // Render the expanded studio under document.body so builder layout, scrolling
  // containers and transformed ancestors cannot clip or reposition it.
  return expanded ? createPortal(preview, document.body) : preview;
}
