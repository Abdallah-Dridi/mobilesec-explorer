import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type Language = "fr" | "en";
type Translate = (fr: string, en: string) => string;
const translators: Record<Language, Translate> = {
  fr: fr => fr,
  en: (_, en) => en
};

export function bilingual<T>(build: (t: Translate) => T) {
  return { fr: build(translators.fr), en: build(translators.en) };
}

const LanguageContext = createContext({
  language: "fr" as Language,
  t: translators.fr,
  setLanguage: (_language: Language) => {}
});

export function useLanguage() {
  return useContext(LanguageContext);
}

const preference = "mobilesec.language";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      return localStorage.getItem(preference) === "en" ? "en" : "fr";
    } catch {
      return "fr";
    }
  });

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem(preference, language);
    } catch {
      // Switching still works when browser storage is disabled.
    }
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, t: translators[language], setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function LanguageSwitch() {
  const { language, setLanguage, t } = useLanguage();
  return (
    <select className="language-switch" aria-label={t("Langue", "Language")}
      value={language} onChange={event => setLanguage(event.target.value as Language)}>
      <option lang="fr" value="fr">Français</option>
      <option lang="en" value="en">English</option>
    </select>
  );
}
