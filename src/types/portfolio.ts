export type ThemeName = "aurora" | "midnight" | "minimal" | "sunset" | "ocean" | "forest" | "rose" | "golden";

export interface Profile {
  name: string;
  title: string;
  email: string;
  github: string;
  skills: string;
  specialty?: string;
  avatar?: string;
  headline?: string;
  intro?: string;
  linkedin?: string;
  cvUrl?: string;
  whatsapp?: string;
  phone?: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  tech: string;
  link: string;
  image?: string;
  images?: string;
  github?: string;
  role?: string;
}

export interface ExperienceEntry {
  id: string;
  title: string;
  company: string;
  period: string;
  description: string;
}

export interface PortfolioData {
  profile: Profile;
  projects: Project[];
  about: string;
  experience?: string;
  experienceItems?: ExperienceEntry[];
  theme: ThemeName;
}
