import { cs } from './locales/cs';
import { de } from './locales/de';
import { en, type Translations } from './locales/en';
import { es } from './locales/es';
import { fr } from './locales/fr';
import { hr } from './locales/hr';
import { it } from './locales/it';
import { nl } from './locales/nl';
import { pl } from './locales/pl';
import { pt } from './locales/pt';
import { sv } from './locales/sv';

export type { Translations };

const TRANSLATIONS = { de, en, fr, es, it, nl, pl, pt, sv, cs, hr };
export type Language = keyof typeof TRANSLATIONS;

export const LANGUAGES: Record<Language, string> = {
  de: 'Deutsch',
  en: 'English',
  fr: 'Français',
  es: 'Español',
  it: 'Italiano',
  nl: 'Nederlands',
  pl: 'Polski',
  pt: 'Português',
  sv: 'Svenska',
  cs: 'Čeština',
  hr: 'Hrvatski',
};

export const getTranslations = (language: Language): Translations => TRANSLATIONS[language];

export function isLanguage(value: string | null | undefined): value is Language {
  return !!value && Object.hasOwn(LANGUAGES, value);
}
