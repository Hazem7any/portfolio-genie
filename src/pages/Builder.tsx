import {lazy as interviewLazy, Suspense as InterviewSuspense} from "react";
import { usePlatformTemplates } from "../hooks/usePlatformTemplates";
import {useBuilderFeatures} from "../hooks/useBuilderFeatures";
import BuilderAssistant from "../components/builder/BuilderAssistant";
import "./BuilderExperience.css";
import AiCareerTools from "../components/builder/AiCareerTools";
import AiPortfolioReview from "../components/builder/AiPortfolioReview";
import { useAuth } from "../context/AuthContext";
import CloudGate from "../components/builder/CloudGate";
import CloudSave, { type CloudStart } from "../components/builder/CloudSave";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useLang } from "../context/LangContext";
import { usePortfolio } from "../hooks/usePortfolio";
import { downloadPortfolio } from "../utils/exportHtml";
import Icon from "../components/Icon";
import PreviewStudio from "../components/builder/PreviewStudio";
import ProfileStep from "../components/builder/ProfileStep";
import ProjectsStep from "../components/builder/ProjectsStep";
import AboutStep from "../components/builder/AboutStep";
import ThemeStep from "../components/builder/ThemeStep";
import "./Builder.css";
import { ThemeName } from "../types/portfolio";
import { themeNames } from "../data/themes";

type Errors = Record<string, string>;

const AiInterview = interviewLazy(() => import("../components/builder/AiInterview"));

export default function Builder() {
  const [params] = useSearchParams();
  const { user } = useAuth();
  const cloudId = params.get("cloud");
  if (cloudId) return <CloudGate key={`${user?.id || "guest"}:${cloudId}`} id={cloudId}>{start => <BuilderEditor key={`${user?.id}:${cloudId}`} cloudStart={start} />}</CloudGate>;
  return <BuilderEditor key="local" />;
}

function BuilderEditor({ cloudStart }: { cloudStart?: CloudStart }) {
  const { t, lang } = useLang();
  const { user: editorUser } = useAuth();
  const portfolio = usePortfolio(cloudStart?.record.data);
  const { data } = portfolio;
  const enabled=useBuilderFeatures();
  const {available:availableTemplates,ready:templatesReady}=usePlatformTemplates();
  const b = t.builder;
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTheme = searchParams.get("theme");
  const appliedTheme = useRef<string | null>(null);
  const validTheme: ThemeName | null =
    requestedTheme && themeNames.includes(requestedTheme as ThemeName) && availableTemplates.includes(requestedTheme as ThemeName)
      ? requestedTheme as ThemeName
      : null;

  useEffect(() => {
    if (!templatesReady || !portfolio.draftReady || !validTheme || appliedTheme.current === validTheme) return;
    appliedTheme.current = validTheme;
    portfolio.setTheme(validTheme);
  }, [validTheme, portfolio.setTheme, portfolio.draftReady, templatesReady]);

  const [step, setStep] = useState(() => validTheme ? 1 : 0);
  const [errors, setErrors] = useState<Errors>({});
  const view = searchParams.get("view") === "preview" ? "preview" : "edit";
  const setView = (next: "edit" | "preview") => setSearchParams(current => {
    const params = new URLSearchParams(current);
    if(next === "preview") params.set("view", "preview"); else params.delete("view");
    return params;
  }, {replace:true});
  const [previewFocus, setPreviewFocus] = useState({ section: "pv-top", nonce: 0 });
  const sectionForStep = (current:number) => current === 1 ? "pv-top" : current === 2 ? "pv-projects" : current === 3 ? "pv-about" : current === 4 ? "pv-contact" : "pv-top";
  const goPreviewTo = (section:string, force = false) => setPreviewFocus(old =>
    !force && old.section === section ? old : { section, nonce: old.nonce + 1 }
  );
  useEffect(() => {goPreviewTo(sectionForStep(step));},[step]);

  const validate = () => {
    const found: Errors = {};

    if (step === 1) {
      if (!data.profile.name.trim()) found.name = b.errors.required;
      if (!data.profile.title.trim()) found.title = b.errors.required;
      if (!/^\S+@\S+\.\S+$/.test(data.profile.email.trim())) found.email = b.errors.email;
    }

    if (step === 2) {
      if (data.projects.length === 0) found.projects = b.errors.noProject;
      data.projects.forEach((project) => {
        if (!project.title.trim()) found[`title-${project.id}`] = b.errors.required;
        if (!project.description.trim()) found[`desc-${project.id}`] = b.errors.required;
      });
    }

    if (step === 3 && !data.about.trim()) found.about = b.errors.required;

    return found;
  };

  const goNext = () => {
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length === 0) setStep(step + 1);
  };

  const goBack = () => {
    setErrors({});
    setStep(step - 1);
  };

  const goTo = (index: number) => {
    if (index < step) {
      setErrors({});
      setStep(index);
    }
  };

  return (
    <main className="builder" data-ai-hero={enabled("hero")?"on":"off"} data-ai-skills={enabled("skills")?"on":"off"} data-ai-description={enabled("description")?"on":"off"} data-ai-about={enabled("about")?"on":"off"}>
      <div className="container">
        <div className="builder-head">
          <h1>{b.title}</h1>
          <p>{b.text}</p>
          {validTheme && (
            <div className="builder-selected-theme" role="status">
              <span aria-hidden="true">✦</span>
              <span>
                {lang === "ar" ? "التصميم المختار" : "Selected template"}
                {" — "}
                {t.themes.items[themeNames.indexOf(data.theme)].name}
              </span>
              <span className="builder-selected-theme-check" aria-hidden="true">✓</span>
            </div>
          )}
        </div>

        {portfolio.saveError && <p role="alert" className="builder-storage-alert">{lang==="ar" ? "تعذر حفظ بعض الملفات محليا يرجى تصدير البورتفوليو قبل إغلاق الصفحة" : "Your browser could not save some uploads locally Please export your portfolio before closing this tab"}</p>}
        <div className="view-switch">
          <button className={view === "edit" ? "active" : ""} onClick={() => setView("edit")}>
            {b.edit}
          </button>
          <button className={view === "preview" ? "active" : ""} onClick={() => setView("preview")}>
            {b.previewTab}
          </button>
        </div>

        <div className={`builder-grid view-${view}`}>
          <section className="form-card card">
            <ol className="stepper">
              {b.steps.map((label, index) => (
                <li key={label} className={index === step ? "now" : index < step ? "done" : ""}>
                  <button type="button" onClick={() => goTo(index)} disabled={index >= step}>
                    <span className="dot">{index < step ? <Icon name="check" size={14} /> : index + 1}</span>
                    <span className="dot-label">{label}</span>
                  </button>
                </li>
              ))}
            </ol>

            <div className="step-body" key={step}
              onFocusCapture={(event) => {
                const element = event.target as HTMLElement;
                const project = element.closest<HTMLElement>("[data-project-id]");
                const group = element.closest<HTMLElement>("[data-preview-section]");
                const target = project ? "pv-projects" : group?.dataset.previewSection || sectionForStep(step);
                // A new focus is a navigation intent, even if this is the same section again
                goPreviewTo(target, true);
              }}
              onPointerDownCapture={(event) => {
                const element = event.target as HTMLElement;
                const project = element.closest<HTMLElement>("[data-project-id]");
                const group = element.closest<HTMLElement>("[data-preview-section]");
                if (project) goPreviewTo("pv-projects", true);
                else if (group) goPreviewTo(group.dataset.previewSection || sectionForStep(step), true);
              }}>
              {step === 0 && (
                <ThemeStep current={data.theme} labels={b.theme} names={t.themes.items} onChange={portfolio.setTheme} available={availableTemplates} ready={templatesReady} />
              )}
              {step === 1 && (
                <ProfileStep profile={data.profile} projects={data.projects} labels={b.profile} errors={errors} onChange={portfolio.setProfile} onSkillsEdit={() => goPreviewTo("pv-skills")} />
              )}
              {step === 2 && (
                <ProjectsStep
                  projects={data.projects}
                  github={data.profile.github}
                  onImport={repo=>{portfolio.importRepository(repo);goPreviewTo("pv-projects");}}
                  labels={b.projects}
                  errorText={b.errors}
                  errors={errors}
                  lang={lang}
                  onAdd={()=>{portfolio.addProject();goPreviewTo("pv-projects");}}
                  onRemove={portfolio.removeProject}
                  onChange={portfolio.updateProject}
                />
              )}
              {step === 3 && (
                <AboutStep
                  data={data}
                  labels={b.about}
                  errorText={b.errors}
                  error={errors.about}
                  lang={lang}
                  onChange={portfolio.setAbout}
                  onExperienceAdd={portfolio.addExperience}
                  onExperienceRemove={portfolio.removeExperience}
                  onExperienceChange={portfolio.updateExperience}
                />
              )}
              {step === 4 && (
                <div className="builder-review" role="region" aria-label={lang === "ar" ? "مراجعة البورتفوليو" : "Portfolio review"}>
                  <span className="builder-review__label">{lang === "ar" ? "جاهز للمعاينة" : "READY TO PREVIEW"}</span>
                  <h2>{lang === "ar" ? "راجع البورتفوليو قبل التنزيل" : "Your portfolio is ready for review"}</h2>
                  <p>{lang === "ar" ? "تعرض المعاينة نفس تصميم الملف النهائي ويمكنك تكبيرها أو عرضها بمقاسات الهاتف والجهاز اللوحي والكمبيوتر قبل التنزيل" : "The live preview shows the real exported portfolio. Expand it or switch between desktop, tablet and mobile before downloading."}</p>
                  <div className="builder-review__summary">
                    <div><span>{lang === "ar" ? "التصميم" : "Theme"}</span><strong>{t.themes.items[themeNames.indexOf(data.theme)].name}</strong></div>
                    <div><span>{lang === "ar" ? "الاسم" : "Name"}</span><strong>{data.profile.name}</strong></div>
                    <div><span>{lang === "ar" ? "المشاريع" : "Projects"}</span><strong>{data.projects.length}</strong></div>
                  </div>
                </div>
              )}
            </div>

            <div className="pg-stage-tools" hidden={step!==4}>
              {enabled("analyzer") && <AiPortfolioReview key={`review-${editorUser?.id||"guest"}`} data={data} ready={portfolio.draftReady} onImprove={target=>{goTo(target === "projects" ? 2 : target === "about" || target === "experience" ? 3 : 1);setView("edit");requestAnimationFrame(()=>{const stepper=document.querySelector<HTMLElement>(".builder .stepper");stepper?.scrollIntoView({block:"start",behavior:"auto"});stepper?.querySelector<HTMLElement>("li.now button")?.focus({preventScroll:true});});}} />}
              {enabled("jobmatch") && <AiCareerTools key="job-match" data={data} ready={portfolio.draftReady} />}
            </div>
            {step===4 && enabled("interview") && <InterviewSuspense fallback={null}><AiInterview key={lang} data={data} ready={portfolio.draftReady} /></InterviewSuspense>}
            <div className="step-buttons">
              {step > 0 && (
                <button type="button" className="btn btn-line" onClick={goBack}>
                  {b.back}
                </button>
              )}
              {step < 4 && (
                <button type="button" className="btn btn-main" onClick={goNext}>
                  {b.next}
                </button>
              )}
              {step === 4 && (
                <button
                  type="button"
                  className="btn btn-main"
                  onClick={() => downloadPortfolio(data, b.preview, lang)}
                >
                  {b.download}
                </button>
              )}
            </div>
            <div className="pg-save-stage" hidden={step!==4}><CloudSave key={`cloud-${editorUser?.id||"guest"}`} data={data} ready={portfolio.draftReady} start={cloudStart} /></div>
          </section>

          <PreviewStudio data={data} labels={b.preview} lang={lang} focusSection={previewFocus.section} focusNonce={previewFocus.nonce} onDownload={() => downloadPortfolio(data, b.preview, lang)} />
        </div>
      </div>
      <BuilderAssistant data={data} step={step}/>
    </main>
  );
}
