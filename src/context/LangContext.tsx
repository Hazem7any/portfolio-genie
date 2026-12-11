import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Lang, Text, text } from "../data/text";

interface LangValue {
  lang: Lang;
  t: Text;
  toggleLang: () => void;
}

const LangContext = createContext<LangValue | null>(null);

function getStartLang(): Lang {
  const saved = localStorage.getItem("lang");
  return saved === "en" || saved === "ar" ? saved : "en";
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(getStartLang);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("lang", lang);
    root.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
    localStorage.setItem("lang", lang);
  }, [lang]);

  const toggleLang = () => setLang((old) => (old === "en" ? "ar" : "en"));

  return (
    <LangContext.Provider value={{ lang, t: text[lang], toggleLang }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  const value = useContext(LangContext);
  if (!value) throw new Error("useLang must be used inside LangProvider");
  return value;
}
