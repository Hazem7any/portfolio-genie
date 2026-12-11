import type { CSSProperties } from "react";
import type { PortfolioData, Project } from "../types/portfolio";
import type { Lang, Text } from "../data/text";
import { startMode } from "../data/themes";
import { getSpecialtyName } from "../data/specialties";
import { skillCategoryLabel } from "../data/skillCategories";

type Props = { data: PortfolioData; labels: Text["builder"]["preview"]; lang: Lang; showIntro?: boolean };
const safeUrl = (str?: string) => str && /^https?:\/\//i.test(str.trim()) ? str.trim() : "";
const imageUrl = (str?: string) => str && (/^https?:\/\//i.test(str.trim()) || /^data:image\/(?:jpeg|png|webp);base64,/i.test(str.trim())) ? str.trim() : "";
const list = (str?: string) => (str || "").split(",").map(x => x.trim()).filter(Boolean);
const socialGitHub = (input: string) => input.replace(/^https?:\/\/(?:www\.)?github\.com\//i, "").replace(/^@/, "").replace(/\/.*/, "");
const getImages = (project: Project) => [...new Set([project.image || "", ...(project.images || "").split(/\r?\n|,(?=\s*https?:\/\/)/i).map(x=>x.trim()).filter(Boolean)].map(imageUrl).filter(Boolean))];
function ImageFallback() { return <svg viewBox="0 0 180 180" role="img" aria-label="Profile avatar"><circle cx="90" cy="90" r="84" fill="currentColor" opacity=".06"/><circle cx="90" cy="64" r="31" fill="currentColor" opacity=".68"/><path d="M29 163c0-36 24-61 61-61s61 25 61 61" fill="currentColor" opacity=".5"/></svg>; }
export default function Preview({data,labels,lang,showIntro = false}: Props) {
  const ar = lang === "ar";
  const p = data.profile;
  const name = p.name.trim() || (ar ? "اسمك هنا" : "Your Name");
  const role = p.title.trim() || getSpecialtyName(p.specialty || "", ar) || (ar ? "مجالك المهني" : "Your Profession");
  const email = p.email.trim();
  const github = p.github.trim();
  const githubUrl = github ? `https://github.com/${encodeURIComponent(socialGitHub(github))}` : "";
  const linkedin = safeUrl(p.linkedin);
  const cv = /^data:application\/pdf;base64,/i.test(p.cvUrl || "") ? (p.cvUrl || "") : safeUrl(p.cvUrl);
  const whatsapp = (p.whatsapp || "").replace(/\D/g, "");
  const phone = (p.phone || "").replace(/[^+\d]/g, "") || (whatsapp ? `+${whatsapp}` : "");
  const avatar = imageUrl(p.avatar);
  const skills = list(p.skills).map(s=>{
    const bits=s.split("|").map(t=>t.trim());
    if(bits.length>=3) return {name:bits[0],level:Math.min(100,Math.max(0,+bits[1]||0)),category:bits[2] || "Professional Skills"};
    const m=s.match(/^(.*?)(?:\s*[:|]\s*(\d{1,3})\s*%?)?$/);
    const name=m?.[1]?.trim()||s;
    return {name,level:m?.[2]?Math.min(100,Math.max(0,Number(m[2]))):0,category:"Professional Skills"};
  });
  const skillGroups = [...new Set(skills.map(skill=>skill.category.trim()).filter(Boolean))];
  const projects = (data.projects||[]).filter(project=>project.title.trim());
  const experience = data.experienceItems?.length
    ? data.experienceItems.filter(item=>item.title.trim()).map(item=>({title:item.title,company:item.company,period:item.period,details:item.description.split(/\r?\n/).map(s=>s.trim()).filter(Boolean)}))
    : (data.experience||"").split(/\r?\n/).map(line=>line.split("|").map(s=>s.trim())).filter(bits=>bits[0]).map(bits=>({title:bits[0],company:bits[1]||"",period:bits[2]||"",details:(bits[3]||"").split(";").map(s=>s.trim()).filter(Boolean)}));
  const about = data.about.trim();
  const nav = [{id:"pv-top",text:ar?"الرئيسية":"Home"},{id:"pv-about",text:labels.about},{id:"pv-skills",text:labels.skills},{id:"pv-projects",text:labels.projects},{id:"pv-experience",text:ar?"الخبرات":"Experience"},{id:"pv-contact",text:labels.contact}];
  const links = [{label:"GitHub",url:githubUrl},{label:"LinkedIn",url:linkedin},{label:"Email",url:email?`mailto:${email}`:""},{label:"WhatsApp",url:whatsapp?`https://wa.me/${whatsapp}`:""}].filter(link=>link.url);
  const sentence = p.intro?.trim() || about.split(/(?<=[.!?؟])\s/)[0] || (ar?"أعرض مهاراتي وأعمالي وخبراتي المهنية":"Explore my skills, projects, and professional experience.");
  const headline = p.headline?.trim() || (ar?`أعرض خبرتي وأعمالي في ${role}`:`Discover my work in ${role}`);
  const line = (i:number): CSSProperties => ({"--mp-delay": `${i*.09}s`} as CSSProperties);
  return <><div className="preview mp-portfolio" id="pv-top" data-theme={data.theme} data-mode={startMode[data.theme]} data-contact-email={email} dir={ar?"rtl":"ltr"} lang={lang}>
    {showIntro && <div className="mp-intro" data-portfolio-intro aria-hidden="true">
      <div className="mp-intro-ambient mp-intro-ambient--one" aria-hidden="true" />
      <div className="mp-intro-ambient mp-intro-ambient--two" aria-hidden="true" />
      <div className="mp-intro-grid" aria-hidden="true" />
      <div className="mp-intro-content">
        <div className="mp-intro-portrait" aria-hidden="true">
          <span className="mp-intro-portrait-ring" />
          <span className="mp-intro-portrait-glow" />
          {avatar ? <img src={avatar} className="mp-intro-avatar" alt="" /> : <div className="mp-intro-avatar mp-intro-avatar--fallback"><ImageFallback /></div>}
        </div>
        <div className="mp-intro-overline">{ar ? "مرحبًا بك في عالمي" : "WELCOME TO MY PORTFOLIO"}</div>
        <h2 className="mp-intro-name">{name}</h2>
        <p className="mp-intro-role">{role}</p>
        <div className="mp-intro-loading"><span /></div>
        <p className="mp-intro-caption">{ar ? "اكتشف أعمالي" : "Discover my work"}</p>
      </div>
      <button type="button" className="mp-intro-skip" data-intro-skip>{ar ? "تخطي" : "Skip intro"} <span aria-hidden="true">↗</span></button>
    </div>}
    <header className="mp-nav"><a href="#pv-top" className="mp-brand">{name.split(" ")[0]}<span>.</span></a><nav className="mp-nav-links">{nav.map((item,index)=><a href={`#${item.id}`} key={item.id} className={index===0?"is-active":undefined} aria-current={index===0?"location":undefined}>{item.text}</a>)}</nav><div className="mp-nav-controls"><button type="button" className="mp-mode" data-mode-toggle aria-label={labels.toggle}>◐</button><button className="mp-menu-toggle" type="button" data-menu-toggle aria-label={ar?"القائمة":"Menu"} aria-expanded="false">☰</button></div></header>
    <section className="mp-hero" id="mp-home"><div className="mp-hero-photo mp-enter"><div className="mp-picture-ring"/>{avatar?<img src={avatar} alt={name} className="mp-hero-img"/>:<div className="mp-hero-img mp-fallback"><ImageFallback/></div>}<span className="mp-photo-glow"/></div><div className="mp-hero-copy mp-enter"><p className="mp-eyebrow">{ar?"أهلا أنا":"HELLO! I'M"} <span>{name}</span></p><h1 className="mp-hero-headline">{headline}</h1><p className="mp-hero-role"><span className="mp-role-pulse" aria-hidden="true" />{role}</p><p className="mp-lead mp-hero-description">{sentence}</p><div className="mp-social">{links.filter(link=>link.label==="GitHub"||link.label==="LinkedIn").map(link=><a key={link.label} href={link.url} target={link.url.startsWith("mailto:")?undefined:"_blank"} rel="noopener noreferrer" aria-label={link.label}>{link.label}</a>)}</div><div className="mp-hero-buttons">{cv&&<a className="mp-button mp-button-outline" href={cv} download={cv.startsWith("data:") ? "resume.pdf" : undefined} target={cv.startsWith("data:") ? undefined : "_blank"} rel="noopener noreferrer">{ar?"عرض السيرة الذاتية":"View CV"} ↗</a>}<a className="mp-button" href="#pv-contact">{ar?"تواصل معي":"Hire Me"} ↗</a></div></div></section>
    <section className="mp-about mp-section" id="pv-about"><div className="mp-shell" data-reveal><h2 className="mp-heading">{ar?"نبذة":"About"} <span>{ar?"عني":"Me"}</span></h2><p className="mp-about-copy">{about||sentence}</p></div></section>
    <section className="mp-skills mp-section" id="pv-skills"><div className="mp-shell"><h2 className="mp-heading" data-reveal>{ar?"المهارات":"Skills"}</h2><div className="mp-filters" data-skill-filters hidden={skillGroups.length===0}>{["All",...skillGroups].map((cat,i)=><button type="button" key={cat} data-skill-filter={i===0?"all":cat} className={i===0?"is-active":""}>{skillCategoryLabel(cat,ar)}</button>)}</div><div className="mp-skill-grid">{skills.map((skill,i)=><div className="mp-skill" data-reveal data-skill-category={skill.category} key={`${skill.name}-${i}`} style={line(i)}><div className="mp-skill-head"><span className="mp-skill-icon">✦</span><strong>{skill.name}</strong></div><div className="mp-skill-progress"><div className="mp-skill-track" role="progressbar" aria-label={skill.name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={skill.level}><span data-skill-level={skill.level} style={{"--mp-level":`${skill.level}%`} as CSSProperties}/></div><span>{`${skill.level}%`}</span></div></div>)}</div>{skills.length===0&&<p className="mp-empty">{ar?"أضف مهاراتك لتظهر هنا":"Add your skills to display them here"}</p>}</div></section>
    <section className="mp-projects mp-section" id="pv-projects"><div className="mp-shell"><h2 className="mp-heading" data-reveal>{labels.projects}</h2><div className="mp-project-list">{projects.length===0&&<p className="mp-empty">{labels.empty}</p>}{projects.map((project,i)=>{const photos=getImages(project);return <article className="mp-project" data-project-id={project.id} data-reveal style={line(i)} key={project.id}><div className="mp-project-media" data-slider><div className="mp-project-track">{photos.length?photos.map((image,j)=><div className="mp-project-slide" key={`${j}-${image}`}><img src={image} alt={`${project.title} ${j+1}`} loading="lazy"/></div>):<div className="mp-project-slide mp-project-placeholder"><span>✦</span><strong>{project.title}</strong></div>}</div>{photos.length>1&&<><button type="button" className="mp-slider-arrow mp-slider-prev" data-slide="prev" aria-label="Previous screenshot">‹</button><button type="button" className="mp-slider-arrow mp-slider-next" data-slide="next" aria-label="Next screenshot">›</button><span className="mp-slider-count">1 / {photos.length}</span></>}</div><div className="mp-project-content"><h3>{project.title}</h3><div className="mp-project-tech">{list(project.tech).map(tech=><span key={tech}>{tech}</span>)}</div>{project.role && <div className="mp-project-role"><strong>{ar?"الدور":"Role"}:</strong> {project.role}</div>}<p>{project.description}</p><div className="mp-project-actions">{safeUrl(project.link)&&<a href={safeUrl(project.link)} target="_blank" rel="noopener noreferrer" className="mp-button">{ar?"مشاهدة المشروع":"Live Demo"} ↗</a>}{safeUrl(project.github)&&<a href={safeUrl(project.github)} target="_blank" rel="noopener noreferrer" className="mp-button mp-button-outline">GitHub ↗</a>}</div></div></article>})}</div></div></section>
    <section className="mp-experience mp-section" id="pv-experience"><div className="mp-shell"><h2 className="mp-heading" data-reveal>{ar?"الخبرات":"Experience"}</h2><div className="mp-timeline">{experience.length?experience.map((item,i)=><div className={`mp-timeline-row ${i%2?"mp-timeline-right":"mp-timeline-left"}`} key={`${item.title}-${i}`} data-reveal><div className="mp-timeline-card"><h3>{item.title}</h3><strong>{item.company}</strong><small>{item.period}</small><ul>{item.details.map((d,j)=><li key={j}>{d}</li>)}</ul></div></div>):<div className="mp-timeline-row mp-timeline-left" data-reveal><div className="mp-timeline-card"><h3>{ar?"رحلتي المهنية":"My journey"}</h3><p>{ar?"أضف الخبرات من نموذج إنشاء البورتفوليو لتظهر هنا":"Add your experience in the portfolio builder to show it here."}</p></div></div>}</div></div></section>
    <section className="mp-contact mp-section" id="pv-contact"><div className="mp-shell"><h2 className="mp-heading" data-reveal>{ar?"تواصل معي":"Contact Me"}</h2><div className="mp-contact-grid"><div className="mp-contact-card" data-reveal><form data-contact-form className="mp-form"><label><span>{ar?"الاسم":"Your Name"}</span><input type="text" name="from_name" required maxLength={120} placeholder={ar?"اسمك":"Your Name"}/></label><label><span>{ar?"البريد الإلكتروني":"Your Email"}</span><input type="email" name="from_email" required maxLength={160} placeholder="you@example.com"/></label><label><span>{ar?"رسالتك":"Your Message"}</span><textarea name="message" required maxLength={2500} rows={5} placeholder={ar?"اكتب رسالتك":"Your message"}/></label><button className="mp-button" disabled={!email} type="submit">{ar?"إرسال الرسالة":"Send Message"} ↗</button><small>{ar?"سيتم فتح تطبيق البريد لإرسال الرسالة":"Opens your email app to send; no server delivery."}</small></form></div><div className="mp-contact-card mp-contact-info" data-reveal><h3>{ar?"خلينا نتواصل":"Get in touch"}</h3><p>{ar?"يسعدني التواصل بخصوص المشاريع والأفكار الجديدة":"Feel free to contact me through any of the platforms below."}</p><div className="mp-contact-links">{links.map(link=><a key={link.label} href={link.url} target={link.url.startsWith("mailto:")?undefined:"_blank"} rel="noopener noreferrer">{link.label} <span>↗</span></a>)}</div></div></div></div></section>
    <footer className="mp-footer"><div className="mp-shell"><div className="mp-footer-grid"><div className="mp-footer-brand"><a href="#pv-top" className="mp-brand">{name.split(" ")[0]}<span>.</span></a><p>{role}</p><p>{p.intro?.trim()||sentence}</p></div><div><h3>{ar?"استكشف":"Explore"}</h3><nav>{nav.slice(0,3).map(item=><a key={item.id} href={`#${item.id}`}>{item.text}</a>)}</nav></div><div><h3>{ar?"أعمالي":"My work"}</h3><nav>{nav.slice(3).map(item=><a key={item.id} href={`#${item.id}`}>{item.text}</a>)}</nav></div><div><h3>{ar?"تواصل":"Connect"}</h3><nav>{links.map(link=><a key={link.label} href={link.url} target={link.url.startsWith("mailto:")?undefined:"_blank"} rel="noopener noreferrer">{link.label} ↗</a>)}</nav></div></div><div className="mp-footer-end">© {new Date().getFullYear()} {name} · {labels.rights}<a href="#pv-top">{ar?"للأعلى":"Back to top"} ↑</a></div></div></footer>
  </div>
    {(whatsapp || phone) && <div className="mp-contact-shortcuts" role="group" aria-label={ar?"التواصل السريع":"Quick contact"}>
      {whatsapp && <a className="mp-contact-shortcut mp-contact-shortcut--whatsapp" href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label={ar?"تواصل عبر واتساب":"Chat on WhatsApp"} title="WhatsApp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.05 2a9.92 9.92 0 0 0-8.56 14.93L2 22l5.22-1.37A10 10 0 1 0 12.05 2zm0 18.2c-1.53 0-3.04-.41-4.34-1.2l-.31-.18-3.09.81.83-3.01-.2-.31a8.18 8.18 0 1 1 7.11 3.89zm4.5-6.14c-.25-.12-1.47-.72-1.7-.8-.23-.09-.39-.12-.56.12-.17.25-.65.8-.8.97-.15.17-.29.19-.54.07a6.69 6.69 0 0 1-1.99-1.23 7.45 7.45 0 0 1-1.38-1.72c-.14-.25-.02-.38.1-.5.11-.11.25-.29.37-.43.13-.14.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.12-.56-1.35-.77-1.84-.2-.48-.4-.41-.56-.41h-.47c-.17 0-.43.06-.66.31s-.87.85-.87 2.06.89 2.38 1.01 2.55c.13.17 1.76 2.7 4.27 3.78.6.26 1.08.42 1.45.53.61.2 1.17.17 1.62.1.49-.07 1.47-.6 1.68-1.18.21-.58.21-1.08.15-1.18-.06-.11-.23-.17-.48-.29z"/></svg></a>}
      {phone && <a className="mp-contact-shortcut mp-contact-shortcut--phone" href={`tel:${phone}`} aria-label={ar?"اتصال هاتفي":"Call phone"} title={ar?"اتصال":"Call"}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.79 19.79 0 0 1 3.09 5.18 2 2 0 0 1 5.08 3h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.78a2 2 0 0 1-.45 2.11L9.06 10.9a16 16 0 0 0 4.04 4.04l1.28-1.27a2 2 0 0 1 2.11-.45c.88.34 1.82.57 2.78.7A2 2 0 0 1 22 16.92z"/></svg></a>}
    </div>}
  </>;
}
