import { describe, expect, it } from 'vitest';
import { getCountryNames } from '../lib/plate/countryNames';
import { COUNTRY_CODES } from '../lib/plate/types';
import { getTranslations } from '.';
import { LANGUAGE_CODES } from './languages';

describe.each(LANGUAGE_CODES)('text in %s', (language) => {
  const t = getTranslations(language);

  it('fits into a search result', () => {
    expect(t.metaTitle.length).toBeLessThanOrEqual(60);
    expect(t.metaDescription.length).toBeLessThanOrEqual(160);
  });

  it('mentions how many countries there are', () => {
    for (const text of [t.metaDescription, t.countriesTitle]) expect(text).toContain(String(COUNTRY_CODES.length));
    expect(getCountryNames(language)).toHaveLength(COUNTRY_CODES.length);
  });

  it('mentions the copy button by its real name', () => {
    expect(t.about.join()).toContain(t.copyLink);
  });
});
