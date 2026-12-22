import { isLanguage, type Language } from '@/i18n/languages';

const STORAGE_KEY = 'language';

/** The visitor's own choice, otherwise the first browser language we have. Browser only. */
export function getPreferredLanguage(): Language | undefined {
  return [readStored(), ...navigator.languages.map((tag) => tag.split('-')[0])].find(isLanguage);
}

export function rememberLanguage(language: Language) {
  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // Storage can be blocked; the page then suggests the browser language again.
  }
}

function readStored(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}
