import { createContext, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "nova-lang";
const LangContext = createContext(null);

/**
 * Arabic-first bilingual store. `t(ar, en)` returns the string for the active
 * language; the document direction follows the language.
 */
export function LangProvider({ children }) {
  const [lang, setLangState] = useState("ar");

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "en" || stored === "ar") setLangState(stored);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const value = useMemo(() => {
    const setLang = (next) => {
      window.localStorage.setItem(STORAGE_KEY, next);
      setLangState(next);
    };
    return {
      lang,
      setLang,
      dir: lang === "ar" ? "rtl" : "ltr",
      t: (ar, en) => (lang === "ar" ? ar : en ?? ar),
    };
  }, [lang]);

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used within <LangProvider>");
  return ctx;
}

export function pickLang(lang, ar, en) {
  return lang === "en" ? en || ar : ar || en;
}