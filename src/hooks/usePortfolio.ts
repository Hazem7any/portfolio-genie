import { useEffect, useState } from "react";
import { PortfolioData, Profile, Project, ThemeName, ExperienceEntry } from "../types/portfolio";

const key = "portfolio-data";
let counter = 0;

function newProject(): Project {
  counter += 1;
  return { id: `${Date.now()}-${counter}`, title: "", description: "", tech: "", link: "" };
}

export function emptyData(): PortfolioData {
  return {
    profile: { name: "", title: "", email: "", github: "", skills: "" },
    projects: [newProject()],
    about: "",
    experience: "",
    experienceItems: [],
    theme: "aurora",
  };
}

function load(): PortfolioData {
  try {
    const saved = localStorage.getItem(key);
    if (saved) return JSON.parse(saved) as PortfolioData;
  } catch {
    localStorage.removeItem(key);
  }
  return emptyData();
}

export function usePortfolio(initialData?: PortfolioData) {
  const [data, setData] = useState<PortfolioData>(() => initialData ?? load());
  const [draftReady, setDraftReady] = useState(Boolean(initialData));
  const [saveError, setSaveError] = useState(false);

  useEffect(() => {
    if (initialData) return; // cloud drafts must never load the guest draft
    if (!("indexedDB" in window)) {setDraftReady(true);return;}
    const request = indexedDB.open("PortfolioGenieDrafts", 1);
    request.onupgradeneeded = () => {if (!request.result.objectStoreNames.contains("drafts")) request.result.createObjectStore("drafts");};
    request.onsuccess = () => {
      const db = request.result;
      const read = db.transaction("drafts", "readonly").objectStore("drafts").get("portfolio");
      read.onsuccess = () => {
        if (read.result && typeof read.result === "object") setData(read.result as PortfolioData);
        setDraftReady(true);
        db.close();
      };
      read.onerror = () => {setDraftReady(true);db.close();};
    };
    request.onerror = () => setDraftReady(true);
    request.onblocked = () => setDraftReady(true);
  }, []);

  useEffect(() => {
    if (initialData || !draftReady) return; // guest persistence only
    const mediaSize = (data.profile.avatar?.length || 0) + (data.profile.cvUrl?.length || 0) + data.projects.reduce((size, project)=>size+(project.image?.length || 0)+(project.images?.length || 0),0);
    const serialized = mediaSize < 1400000 ? JSON.stringify(data) : "";
    // Local storage is a fallback for small drafts and migration from earlier versions.
    try {if (serialized && serialized.length < 1400000) localStorage.setItem(key, serialized);} catch {/* IndexedDB holds the full draft */}
    if (!("indexedDB" in window)) {setSaveError(!serialized || serialized.length >= 1400000);return;}
    const request = indexedDB.open("PortfolioGenieDrafts", 1);
    request.onupgradeneeded = () => {if (!request.result.objectStoreNames.contains("drafts")) request.result.createObjectStore("drafts");};
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction("drafts", "readwrite");
      tx.objectStore("drafts").put(data,"portfolio");
      tx.oncomplete = () => {setSaveError(false);db.close();};
      tx.onerror = () => {setSaveError(true);db.close();};
      tx.onabort = () => {setSaveError(true);db.close();};
    };
    request.onerror = () => setSaveError(true);
  }, [data, draftReady]);

  const setProfile = (field: keyof Profile, value: string) => {
    setData((old) => ({ ...old, profile: { ...old.profile, [field]: value } }));
  };

  const addProject = () => {
    setData((old) => ({ ...old, projects: [...old.projects, newProject()] }));
  };

  const importRepository = (repo: {name:string;description:string;html_url:string;language:string|null;homepage?:string|null;topics?:string[]}) => {
    const url = repo.html_url.startsWith("https://github.com/") ? repo.html_url : "";
    if (!url) return;
    const project: Project = {
      id: `${Date.now()}-gh-${++counter}`,
      title: repo.name.replace(/[-_]+/g," "),
      description: repo.description || "",
      tech: [repo.language, ...(repo.topics||[]).slice(0,5)].filter(Boolean).join(", "),
      link: repo.homepage && /^https?:\/\//i.test(repo.homepage) ? repo.homepage : "",
      github: url,
      role: "",
      images: "",
    };
    setData(old=>({...old,projects:[...old.projects.filter(p=>p.title.trim()||p.description.trim()||p.github),project]}));
  };

  const updateProject = (id: string, field: keyof Project, value: string) => {
    setData((old) => ({
      ...old,
      projects: old.projects.map((p) => (p.id === id ? { ...p, [field]: value } : p)),
    }));
  };

  const removeProject = (id: string) => {
    setData((old) => ({ ...old, projects: old.projects.filter((p) => p.id !== id) }));
  };

  const setAbout = (about: string) => setData((old) => ({ ...old, about }));

  const setExperience = (experience: string) => setData((old) => ({ ...old, experience }));

  const addExperience = () => {
    setData(old => ({...old, experienceItems: [...(old.experienceItems || []), {id: `${Date.now()}-exp-${++counter}`,title:"",company:"",period:"",description:""}]}));
  };
  const updateExperience = (id: string, field: keyof ExperienceEntry, value: string) => {
    setData(old => ({...old, experienceItems: (old.experienceItems || []).map(item => item.id === id ? {...item, [field]:value} : item)}));
  };
  const removeExperience = (id: string) => {
    setData(old => ({...old, experienceItems: (old.experienceItems || []).filter(item=>item.id !== id)}));
  };
  const setTheme = (theme: ThemeName) => setData((old) => ({ ...old, theme }));

  return { data, draftReady, saveError, setProfile, addProject, importRepository, updateProject, removeProject, setAbout, setExperience, addExperience, updateExperience, removeExperience, setTheme };
}
