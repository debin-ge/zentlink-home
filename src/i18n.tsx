import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { copy, type Copy, type Lang } from "./copy";

type I18n = { lang: Lang; t: Copy; setLang: (lang: Lang) => void };

const I18nContext = createContext<I18n | null>(null);

function initialLang(): Lang {
  const saved = localStorage.getItem("zentlink-lang");
  if (saved === "zh" || saved === "en") return saved;
  return navigator.language.toLowerCase().startsWith("zh") ? "zh" : "en";
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  useEffect(() => {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  }, [lang]);

  const setLang = (next: Lang) => {
    localStorage.setItem("zentlink-lang", next);
    setLangState(next);
  };

  return <I18nContext.Provider value={{ lang, t: copy[lang], setLang }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
