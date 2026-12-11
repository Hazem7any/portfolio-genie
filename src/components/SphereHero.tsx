import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { Link } from "react-router-dom";
import { useLang } from "../context/LangContext";
import "./SphereHero.css";

type Particle = { x:number; y:number; vx:number; vy:number; r:number };

// Particle-field motion follows the source CodeSphere Hero canvas implementation.
function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let visible = true;
    let lastFrame = 0;
    let cachedWidth = 1;
    let cachedHeight = 1;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.25);
      const w = Math.max(1, canvas.clientWidth); const h = Math.max(1, canvas.clientHeight);
      cachedWidth = w; cachedHeight = h;
      canvas.width = Math.floor(w * ratio); canvas.height = Math.floor(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();
    const points: Particle[] = Array.from({ length: window.matchMedia("(max-width: 700px)").matches ? 15 : 34 }, () => ({
      x: Math.random() * canvas.clientWidth, y: Math.random() * canvas.clientHeight,
      vx: (Math.random() - .5) * .32, vy: (Math.random() - .5) * .32,
      r: 1 + Math.random() * 1.4,
    }));
    const draw = (time = 0) => {
      if (!visible || document.hidden) return;
      // Cap decorative particles at ~25 FPS, avoiding layout reads on every frame.
      if (!reduce && time && time - lastFrame < 40) {
        raf = requestAnimationFrame(draw);
        return;
      }
      if (time) lastFrame = time;
      const w=cachedWidth,h=cachedHeight;
      ctx.clearRect(0,0,w,h);
      ctx.fillStyle=document.documentElement.getAttribute("data-theme")==="light"?"rgba(100,58,229,.82)":"rgba(171,126,255,.82)";
      ctx.beginPath();
      for (const p of points) {
        if (!reduce) {p.x+=p.vx;p.y+=p.vy; if(p.x<0||p.x>w)p.vx*=-1;if(p.y<0||p.y>h)p.vy*=-1;}
        ctx.moveTo(p.x+p.r,p.y);ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      }
      ctx.fill();
      if (!reduce) raf=requestAnimationFrame(draw);
    };
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;cancelAnimationFrame(raf);if(visible)draw();},{threshold:0});
    observer.observe(canvas);
    const onResize=()=>{resize();if(reduce)draw();};
    const onVisibility=()=>{cancelAnimationFrame(raf);if(!document.hidden && visible)draw();};
    document.addEventListener("visibilitychange",onVisibility);
    window.addEventListener("resize",onResize);
    if(reduce)draw();
    return()=>{cancelAnimationFrame(raf);observer.disconnect();window.removeEventListener("resize",onResize);document.removeEventListener("visibilitychange",onVisibility)};
  }, []);
  return <canvas ref={canvasRef} className="sphere-hero__canvas" aria-hidden="true" />;
}

function Typewriter({lang}:{lang:"ar"|"en"}) {
  const textRef=useRef<HTMLSpanElement>(null);
  const [active,setActive]=useState(true);
  useEffect(()=>{
    const node=textRef.current; if(!node || !("IntersectionObserver" in window))return;
    const observer=new IntersectionObserver(([entry])=>setActive(entry.isIntersecting)); observer.observe(node);
    return()=>observer.disconnect();
  },[]);
  const words=lang==="ar"?["تستحق أن تُرى","تحكي قصتك","تترك انطباعًا","تُظهر تميزك"]:["deserve to be seen","tell your story","leave a mark","show your talent"];
  const [index,setIndex]=useState(0),[value,setValue]=useState(lang === "ar" ? "تستحق أن تُرى" : "deserve to be seen"),[deleting,setDeleting]=useState(false);
  useEffect(()=>{setIndex(0);setValue(lang === "ar" ? "تستحق أن تُرى" : "deserve to be seen");setDeleting(false)},[lang]);
  useEffect(()=>{
    if(!active)return;
    const target=words[index];
    const delay=!deleting?(value.length<target.length?55:2400):38;
    const timer=window.setTimeout(()=>{
      if(!deleting&&value.length<target.length)setValue(target.slice(0,value.length+1));
      else if(!deleting)setDeleting(true);
      else if(value.length>0)setValue(value.slice(0,-1));
      else{setDeleting(false);setIndex(i=>(i+1)%words.length)}
    },delay);
    return()=>window.clearTimeout(timer);
  },[value,deleting,index,lang,active]);
  return <span ref={textRef} className="sphere-hero__tw">{value}</span>;
}

function MagneticLink({to,children,kind}:{to:string;children:React.ReactNode;kind:"primary"|"ghost"}) {
  const ref=useRef<HTMLAnchorElement>(null);
  const handleMove=(event:MouseEvent<HTMLAnchorElement>)=>{
    if(window.matchMedia("(pointer:coarse)").matches)return;
    const box=ref.current?.getBoundingClientRect();if(!box)return;
    const el=ref.current!;el.style.setProperty("--mag-x",`${(event.clientX-box.left-box.width/2)*.3}px`);
    el.style.setProperty("--mag-y",`${(event.clientY-box.top-box.height/2)*.3}px`);
  };
  const reset=()=>{ref.current?.style.setProperty("--mag-x","0px");ref.current?.style.setProperty("--mag-y","0px")};
  return <Link ref={ref} to={to} onMouseMove={handleMove} onMouseLeave={reset} onBlur={reset} className={`sphere-hero__btn sphere-hero__btn--${kind}`}>{children}{kind==="primary"&&<span className="sphere-hero__btn-shine" aria-hidden="true"/>}</Link>;
}


const portfolioSamples = [
  { name: "Alex Morgan", title: "Creative developer", word: "Crafting digital experiences", tone: "violet", face: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=260&h=310&fit=crop&auto=format", shot: "https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=420&h=210&fit=crop&auto=format" },
  { name: "Sofia Chen", title: "Product designer", word: "Design with intention", tone: "cream", face: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=260&h=310&fit=crop&auto=format", shot: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=420&h=210&fit=crop&auto=format" },
  { name: "Daniel Brooks", title: "Full-stack engineer", word: "Ideas into reality", tone: "night", face: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=260&h=310&fit=crop&auto=format", shot: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=420&h=210&fit=crop&auto=format" },
] as const;

function PortfolioShowcase({ ar }: { ar: boolean }) {
  const [active,setActive] = useState(0);
  const [onScreen,setOnScreen] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!root.current || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), {threshold: .01});
    io.observe(root.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!onScreen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setActive(v => (v+1)%portfolioSamples.length), 3900);
    return () => window.clearInterval(t);
  },[onScreen]);
  return <div className="sphere-showcase" ref={root} role="group" aria-label={ar?"نماذج بورتفوليو متحركة":"Animated portfolio examples"}>
    <div className="sphere-showcase__aura" aria-hidden="true"/>
    {portfolioSamples.map((sample,i) => {
      const distance=(i-active+portfolioSamples.length)%portfolioSamples.length;
      const slot=distance===0?"active":distance===1?"right":"left";
      return <article key={sample.name} className={`sphere-preview sphere-preview--${slot} sphere-preview--${sample.tone}`} aria-hidden={slot!=="active"}>
        <div className="sphere-preview__browser"><span className="sphere-preview__dots"><i/><i/><i/></span><span>portfolio.genie / {sample.name.split(" ")[0].toLowerCase()}</span><span>↗</span></div>
        <div className="sphere-preview__top"><strong>{sample.name.split(" ")[0]}.</strong><span>Work&nbsp;&nbsp; About&nbsp;&nbsp; Contact</span></div>
        <div className="sphere-preview__hero"><div className="sphere-preview__copy"><small>PORTFOLIO / 2026</small><h3>{sample.word}</h3><p>{sample.title}</p><span className="sphere-preview__work">Explore work ↗</span></div><img src={sample.face} alt="" loading={slot === "active" ? "eager" : "lazy"} fetchPriority={slot === "active" ? "high" : "low"} decoding="async" width="130" height="155"/></div>
        <div className="sphere-preview__project"><img src={sample.shot} alt="" loading="lazy" decoding="async" width="420" height="210"/><div><small>SELECTED WORK</small><strong>Featured project</strong><span>View project ↗</span></div></div>
      </article>
    })}
  </div>;
}

const positions:CSSProperties[]=[{top:"21%",left:"4%"},{top:"21%",right:"4%"},{bottom:"24%",left:"3%"},{bottom:"24%",right:"3%"}];

export default function SphereHero() {
  const {lang}=useLang();const ar=lang==="ar";
  const section=useRef<HTMLElement>(null);
  const content=useRef<HTMLDivElement>(null);
  const scroll=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    let raf=0;
    let previousY=-1;
    const update=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{
      const y=Math.min(window.scrollY,650);
      if(y===previousY)return; previousY=y;
      if(content.current){content.current.style.transform=`translate3d(0,${-y*.2}px,0) scale(${1-y*.00016})`;content.current.style.opacity=String(Math.max(0,1-y/350));}
      if(scroll.current)scroll.current.style.opacity=String(Math.max(0,1-y/160));
    })};
    update();window.addEventListener("scroll",update,{passive:true});return()=>{window.removeEventListener("scroll",update);cancelAnimationFrame(raf)};
  },[]);
  const tags=ar?["تصميمات احترافية","تحسين بالذكاء الاصطناعي","معاينة فورية","تصدير البورتفوليو"]:["Premium Templates","AI Content Polish","Live Preview","Export Portfolio"];
  const heading=ar?["بورتفوليو", "يعبر عنك"]:["Your work", "deserves"];
  return <section className="sphere-hero" ref={section} id="home">
    <ParticleField />
    <div className="sphere-hero__glow sphere-hero__glow--1"/><div className="sphere-hero__glow sphere-hero__glow--2"/><div className="sphere-hero__glow sphere-hero__glow--3"/>
    <div className="sphere-hero__aura sphere-hero__aura--violet" aria-hidden="true"/><div className="sphere-hero__aura sphere-hero__aura--cyan" aria-hidden="true"/><div className="sphere-hero__beam sphere-hero__beam--one" aria-hidden="true"/><div className="sphere-hero__beam sphere-hero__beam--two" aria-hidden="true"/><div className="sphere-hero__grid"/>
    <div className="sphere-hero__light-stage" aria-hidden="true">
      <span className="sphere-hero__soft-wave sphere-hero__soft-wave--left" />
      <span className="sphere-hero__soft-wave sphere-hero__soft-wave--right" />
      <span className="sphere-hero__soft-wave sphere-hero__soft-wave--vertical" />
    </div>
    {tags.map((tag,i)=><div className="sphere-hero__tag" key={tag} style={{...positions[i],"--tag-delay":`${.4+i*.12}s`,"--float-time":`${4+i*.2}s`} as CSSProperties}><div className="sphere-hero__tag-inner">{tag}</div></div>)}
    <div className="sphere-hero__content" ref={content}>
      <div className="sphere-hero__badge"><span className="sphere-hero__badge-pulse"/>{ar?"اصنع حضورك الرقمي":"MAKE YOUR WORK UNFORGETTABLE"}</div>
      <h1 className="sphere-hero__title">
        <span className="sphere-hero__title-line">{heading.map((word,i)=><span key={i} className="sphere-hero__title-word" style={{"--word-delay":`${.08+i*.09}s`} as CSSProperties}>{word}</span>)}</span>
        <span className="sphere-hero__title-line sphere-hero__title-line--2"><span className="sphere-hero__title-accent"><Typewriter lang={lang}/></span></span>
      </h1>
      <p className="sphere-hero__sub">{ar?"حوّل مشاريعك ومهاراتك إلى بورتفوليو احترافي يعكس شخصيتك اختر التصميم أضف بياناتك وحسّن المحتوى ثم عاين النتيجة":"Turn your skills and projects into a beautiful, personal portfolio. Pick a design, add your content, polish it and preview the result."}</p>
      <div className="sphere-hero__ctas">
        <MagneticLink kind="primary" to="/builder"><span>{ar?"ابدأ بورتفوليوك":"Build your portfolio"}</span><span className="sphere-hero__btn-icon" aria-hidden="true">{ar?"↖":"↗"}</span></MagneticLink>
        <MagneticLink kind="ghost" to="/#themes">{ar?"استكشف التصميمات":"Explore templates"}</MagneticLink>
      </div>
      <PortfolioShowcase ar={ar} />
    </div>
    <div className="sphere-hero__scroll" ref={scroll} aria-hidden="true">↓</div>
    <div className="sphere-hero__fade-bottom" />
  </section>;
}
