/** Kept apart from the translations so that the browser doesn't load all of them. */
export const LANGUAGES = {
  de: { name: 'Deutsch', suggestion: 'Diese Seite gibt es auch auf Deutsch' },
  en: { name: 'English', suggestion: 'This page is also available in English' },
  fr: { name: 'Français', suggestion: 'Cette page existe aussi en français' },
  es: { name: 'Español', suggestion: 'Esta página también está en español' },
  it: { name: 'Italiano', suggestion: 'Questa pagina è disponibile anche in italiano' },
  nl: { name: 'Nederlands', suggestion: 'Deze pagina is er ook in het Nederlands' },
  pl: { name: 'Polski', suggestion: 'Ta strona jest dostępna także po polsku' },
  pt: { name: 'Português', suggestion: 'Esta página também está disponível em português' },
  sv: { name: 'Svenska', suggestion: 'Den här sidan finns också på svenska' },
  cs: { name: 'Čeština', suggestion: 'Tato stránka je dostupná také v češtině' },
  hr: { name: 'Hrvatski', suggestion: 'Ova je stranica dostupna i na hrvatskom' },
};
export type Language = keyof typeof LANGUAGES;

export const LANGUAGE_CODES = Object.keys(LANGUAGES) as Language[];

/** Lives at "/", where it has always been. Every other language has its own folder. */
export const DEFAULT_LANGUAGE: Language = 'en';

export const languagePath = (language: Language) => (language === DEFAULT_LANGUAGE ? '/' : `/${language}/`);

export function isLanguage(value: string | null | undefined): value is Language {
  return !!value && Object.hasOwn(LANGUAGES, value);
}
