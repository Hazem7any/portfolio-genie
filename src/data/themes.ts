import type { ThemeName } from "../types/portfolio";

export const themeNames: ThemeName[] = ["aurora","midnight","minimal","sunset","ocean","forest","rose","golden"];

export const themes: Record<ThemeName,{accent:string;accent2:string}> = {
  aurora: { accent: "#8654ed", accent2: "#26bedf" },
  midnight: { accent: "#151b54", accent2: "#7965f3" },
  minimal: { accent: "#282c32", accent2: "#9ca3ac" },
  sunset: { accent: "#ff862f", accent2: "#f05191" },
  ocean: { accent: "#0352a6", accent2: "#40baf5" },
  forest: { accent: "#215f37", accent2: "#a4d26c" },
  rose: { accent: "#a83d7b", accent2: "#f0a4ce" },
  golden: { accent: "#986220", accent2: "#f0bd60" },
};

export const startMode: Record<ThemeName,"light"|"dark"> = {
  aurora: "dark",
  midnight: "dark",
  minimal: "light",
  sunset: "light",
  ocean: "dark",
  forest: "dark",
  rose: "light",
  golden: "light",
};
