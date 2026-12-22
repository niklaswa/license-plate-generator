import { DEFAULT_LANGUAGE, LANGUAGE_CODES, languagePath } from '@/i18n/languages';

export const SITE_URL = 'https://license-plate.niklas.top';
export const REPOSITORY = 'https://github.com/niklaswa/license-plate-generator';

/** The address of every language, for hreflang links and the sitemap. */
export const LANGUAGE_URLS: Record<string, string> = {
  ...Object.fromEntries(LANGUAGE_CODES.map((language) => [language, SITE_URL + languagePath(language)])),
  'x-default': SITE_URL + languagePath(DEFAULT_LANGUAGE),
};
