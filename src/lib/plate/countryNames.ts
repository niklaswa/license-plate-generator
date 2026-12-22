import type { Language } from '@/i18n/languages';
import { COUNTRIES } from './countries';
import { COUNTRY_CODES, type CountryCode } from './types';

/** All countries with their name in the given language, sorted by name. */
export function getCountryNames(language: Language): { code: CountryCode; iso: string; name: string }[] {
  const names = new Intl.DisplayNames([language], { type: 'region' });
  return COUNTRY_CODES
    .map((code) => ({ code, iso: COUNTRIES[code].iso, name: names.of(COUNTRIES[code].iso)! }))
    .sort((a, b) => a.name.localeCompare(b.name, language));
}
