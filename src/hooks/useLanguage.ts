import { useEffect, useSyncExternalStore } from 'react';
import { getTranslations, isLanguage, type Language } from '@/i18n';

const STORAGE_KEY = 'language';
const DEFAULT_LANGUAGE: Language = 'en';

const listeners = new Set<() => void>();
let current: Language | null = null;

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** The visitor's own choice, otherwise the first browser language we have. */
function getLanguage(): Language {
  if (!current) {
    const candidates = [readStored(), ...navigator.languages.map((tag) => tag.split('-')[0])];
    current = candidates.find(isLanguage) ?? DEFAULT_LANGUAGE;
  }
  return current;
}

function setLanguage(language: Language) {
  current = language;
  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // Storage can be blocked; the choice then lasts until the page is closed.
  }
  listeners.forEach((listener) => listener());
}

function readStored(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function useLanguage() {
  const language = useSyncExternalStore(subscribe, getLanguage, () => DEFAULT_LANGUAGE);
  const t = getTranslations(language);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = t.pageTitle;
  }, [language, t]);

  return { t, language, setLanguage };
}
