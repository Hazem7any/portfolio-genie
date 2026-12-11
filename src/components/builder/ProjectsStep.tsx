import { useState } from "react";
import GitHubRepoPicker from "./GitHubRepoPicker";
import Field from "../Field";
import Icon from "../Icon";
import { Project } from "../../types/portfolio";
import { Lang, Text } from "../../data/text";
import { improveDescription, getAiErrorMessage } from "../../services/api";

interface ProjectsStepProps {
  projects: Project[];
  github: string;
  onImport: (repo:{name:string;description:string;html_url:string;language:string|null;homepage?:string|null;topics?:string[]})=>void;
  labels: Text["builder"]["projects"];
  errorText: Text["builder"]["errors"];
  errors: Record<string, string>;
  lang: Lang;
  onAdd: () => void;
  onRemove: (id: string) => void;
  onChange: (id: string, field: keyof Project, value: string) => void;
}

export default function ProjectsStep(props: ProjectsStepProps) {
  const { projects, labels, errors, lang, onAdd, onRemove, onChange } = props;
  const [busy, setBusy] = useState("");
  const [aiError, setAiError] = useState("");
  const [uploadError, setUploadError] = useState("");
  const imageItems = (project:Project) => [project.image || "", ...(project.images || "").split(/\r?\n/)].filter(x=>x.startsWith("data:image/") || /^https?:\/\//i.test(x));
  const setImages = (project:Project, items:string[]) => {
    onChange(project.id,"image",items[0] || "");
    onChange(project.id,"images",items.slice(1).join("\n"));
  };
  const uploadScreenshots = async (project: Project, images: FileList | null) => {
    if (!images?.length) return;
    const existing=imageItems(project);
    const files=Array.from(images);
    const accepted=files.filter(file=>/^image\/(png|jpeg|webp)$/.test(file.type) && file.size <= 8*1024*1024).slice(0,Math.max(0,8-existing.length));
    if (!accepted.length) {setUploadError(lang==="ar"?"يمكن إضافة ثماني صور بحد أقصى ويجب أن يكون نوع الملف PNG أو JPG أو WEBP":"Up to 8 PNG JPG or WEBP images are allowed");return;}
    setUploadError("");
    const encoded = await Promise.all(accepted.map(file => new Promise<string>(resolve => {
      const picture = new Image(); const url=URL.createObjectURL(file);
      picture.onload=()=>{
        const canvas=document.createElement("canvas");
        const ratio=Math.min(1,1200/Math.max(picture.width,picture.height));
        canvas.width=Math.max(1,Math.round(picture.width*ratio));canvas.height=Math.max(1,Math.round(picture.height*ratio));
        canvas.getContext("2d")?.drawImage(picture,0,0,canvas.width,canvas.height);
        URL.revokeObjectURL(url);resolve(canvas.toDataURL("image/jpeg",.76));
      };picture.onerror=()=>{URL.revokeObjectURL(url);resolve("");};picture.src=url;
    })));
    setImages(project,[...existing,...encoded.filter(Boolean)]);
  };
  const rearrange = (project:Project,index:number,change:number) => {
    const items=imageItems(project), destination=index+change;
    if(destination<0 || destination>=items.length)return;
    [items[index],items[destination]]=[items[destination],items[index]];
    setImages(project,items);
  };

  const improve = async (project: Project) => {
    if (!project.description.trim()) return;
    setBusy(project.id);
    setAiError("");
    try {
      const better = await improveDescription(project, lang);
      onChange(project.id, "description", better);
    } catch (error) {
      setAiError(getAiErrorMessage(error,lang));
    }
    setBusy("");
  };

  return (
    <div className="projects">
      <GitHubRepoPicker github={props.github} ar={lang==="ar"} existing={projects.map(p=>p.github||"")} onImport={props.onImport}/>
      {errors.projects && <p className="form-error">{errors.projects}</p>}
      {aiError && <p className="form-error">{aiError}</p>}

      {projects.map((project, index) => (
        <div className="project-box" data-project-id={project.id} key={project.id}>
          <div className="project-top">
            <strong>
              {labels.item} {index + 1}
            </strong>
            {projects.length > 1 && (
              <button type="button" className="link-button" onClick={() => onRemove(project.id)}>
                {labels.remove}
              </button>
            )}
          </div>

          <p className="pg-project-help">{lang==="ar"?"هذه المعلومات ستظهر في بطاقة المشروع داخل البورتفوليو":"Everything here appears in this project card on your portfolio"}</p>
          <div className="form-grid">
            <Field label={labels.name} error={errors[`title-${project.id}`]}>
              <input value={project.title} onChange={(e) => onChange(project.id, "title", e.target.value)} />
            </Field>
            <Field label={labels.tech}>
              <input dir="ltr" value={project.tech} onChange={(e) => onChange(project.id, "tech", e.target.value)} />
            </Field>
            <div className="full">
              <Field label={labels.desc} error={errors[`desc-${project.id}`]}>
                <textarea
                  rows={4}
                  value={project.description}
                  onChange={(e) => onChange(project.id, "description", e.target.value)}
                />
              </Field>
              <button
                type="button"
                className="ai-button"
                disabled={busy === project.id || !project.description.trim()}
                onClick={() => improve(project)}
              >
                <Icon name="sparkles" size={16} />
                {busy === project.id ? labels.improving : labels.improve}
              </button>
            </div>
            <div className="full pg-gallery-editor">
              <div className="pg-input-heading"><span className="pg-input-heading__icon">▧</span><div><strong>{lang==="ar"?"معرض صور المشروع":"Project image gallery"}</strong><p>{lang==="ar"?"ارفع الصور من جهازك وحدد صورة الغلاف ثم رتب بقية صور السلايدر":"Upload photos then choose a cover image and arrange your slideshow"}</p></div></div>
              <label className="pg-gallery-editor__drop">
                <span className="pg-gallery-editor__plus">+</span>
                <strong>{lang==="ar"?"إضافة صور المشروع":"Upload project screenshots"}</strong>
                <small>{lang==="ar"?"حتى ثماني صور لكل مشروع ويمكن رفع عدة صور في المرة الواحدة":"Up to eight images per project and multiple files at once"}</small>
                <input type="file" accept="image/png,image/jpeg,image/webp" multiple onChange={e=>{void uploadScreenshots(project,e.currentTarget.files);e.currentTarget.value="";}}/>
              </label>
              {uploadError && <p className="form-error" role="alert">{uploadError}</p>}
              {imageItems(project).length>0&&<div className="pg-gallery-editor__list">
                {imageItems(project).map((src,j)=><div key={`${src.slice(0,40)}-${j}`} className={`pg-gallery-editor__tile ${j===0?"is-cover":""}`}>
                  <img src={src} alt={lang==="ar"?`صورة المشروع ${j+1}`:`Project screenshot ${j+1}`}/>
                  <span className="pg-gallery-editor__badge">{j===0?(lang==="ar"?"صورة الغلاف":"Cover image"):`${j+1} / ${imageItems(project).length}`}</span>
                  <div className="pg-gallery-editor__tile-actions">
                    {j>0&&<button type="button" onClick={()=>setImages(project,[src,...imageItems(project).filter((_,k)=>k!==j)])}>{lang==="ar"?"تعيين كغلاف":"Set as cover"}</button>}
                    <button type="button" disabled={j===0} title={lang==="ar"?"السابق":"Move left"} onClick={()=>rearrange(project,j,-1)}>←</button>
                    <button type="button" disabled={j===imageItems(project).length-1} title={lang==="ar"?"التالي":"Move right"} onClick={()=>rearrange(project,j,1)}>→</button>
                    <button type="button" aria-label={lang==="ar"?"حذف الصورة":"Remove image"} onClick={()=>setImages(project,imageItems(project).filter((_,k)=>k!==j))}>×</button>
                  </div>
                </div>)}
              </div>}
            </div>
            <Field label={lang === "ar" ? "الدور في المشروع اختياري" : "Your role in this project (optional)"}>
              <input value={project.role || ""} onChange={e => onChange(project.id, "role", e.target.value)} placeholder={lang === "ar" ? "مطور واجهات" : "Front-End Developer"}/>
            </Field>
            <Field label={lang === "ar" ? "رابط GitHub للمشروع اختياري" : "Project GitHub URL (optional)"}>
              <input dir="ltr" type="url" value={project.github || ""} onChange={e => onChange(project.id, "github", e.target.value)} placeholder="https://github.com/..." />
            </Field>
            <div className="full">
              <Field label={labels.link}>
                <input dir="ltr" value={project.link} onChange={(e) => onChange(project.id, "link", e.target.value)} />
              </Field>
            </div>
          </div>
        </div>
      ))}

      <button type="button" className="btn btn-line add-button" onClick={onAdd}>
        + {labels.add}
      </button>
    </div>
  );
}
