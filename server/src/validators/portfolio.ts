
import { z } from "zod";

const text = z.string().max(20000);
const media = z.string().max(12000000);

const profileSchema = z.object({
  name: text,
  title: text,
  email: text,
  github: text,
  skills: text,
  specialty: text.optional(),
  avatar: media.optional(),
  headline: text.optional(),
  intro: text.optional(),
  linkedin: text.optional(),
  cvUrl: media.optional(),
  whatsapp: text.optional(),
  phone: text.optional(),
}).strict();

const projectSchema = z.object({
  id: text,
  title: text,
  description: text,
  tech: text,
  link: text,
  image: media.optional(),
  images: media.optional(),
  github: text.optional(),
  role: text.optional(),
}).strict();

const experienceSchema = z.object({
  id: text,
  title: text,
  company: text,
  period: text,
  description: text,
}).strict();

export const portfolioDataSchema = z.object({
  profile: profileSchema,
  projects: z.array(projectSchema).max(100),
  about: text,
  experience: text.optional(),
  experienceItems: z.array(experienceSchema).max(100).optional(),
  theme: z.enum([
    "aurora",
    "midnight",
    "minimal",
    "sunset",
    "ocean",
    "forest",
    "rose",
    "golden",
  ]),
}).strict();

export const createPortfolioSchema = z.object({
  title: z.string().trim().min(1).max(120),
  data: portfolioDataSchema,
}).strict();

export const updatePortfolioSchema = createPortfolioSchema.extend({
  revision: z.number().int().min(1),
});
