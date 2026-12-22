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
import type { Language } from './languages';

export type { Language, Translations };

const TRANSLATIONS: Record<Language, Translations> = { de, en, fr, es, it, nl, pl, pt, sv, cs, hr };

export const getTranslations = (language: Language): Translations => TRANSLATIONS[language];
