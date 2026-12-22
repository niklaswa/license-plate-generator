import type { MetadataRoute } from 'next';
import { LANGUAGE_CODES } from '@/i18n/languages';
import { LANGUAGE_URLS } from '@/lib/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return LANGUAGE_CODES.map((language) => ({
    url: LANGUAGE_URLS[language],
    alternates: { languages: LANGUAGE_URLS },
  }));
}
