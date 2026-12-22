import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { getTranslations } from '@/i18n';
import { DEFAULT_LANGUAGE, isLanguage, LANGUAGE_CODES, languagePath, type Language } from '@/i18n/languages';
import { LANGUAGE_URLS, SITE_URL } from '@/lib/site';
import '../globals.css';

interface Props {
  params: Promise<{ language?: string[] }>;
}

/** Only the addresses listed here exist: "/" and one folder per language. */
export const dynamicParams = false;

export function generateStaticParams() {
  return LANGUAGE_CODES.map((language) => ({ language: language === DEFAULT_LANGUAGE ? [] : [language] }));
}

async function getLanguage(params: Props['params']): Promise<Language> {
  const code = (await params).language?.[0];
  return isLanguage(code) ? code : DEFAULT_LANGUAGE;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const language = await getLanguage(params);
  const { metaTitle: title, metaDescription: description, pageTitle } = getTranslations(language);
  const path = languagePath(language);
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    icons: '/favicon.svg',
    alternates: { canonical: path, languages: LANGUAGE_URLS },
    openGraph: {
      type: 'website',
      siteName: getTranslations(DEFAULT_LANGUAGE).pageTitle,
      url: path,
      title,
      description,
      locale: language,
      images: { url: `/og/${language}.jpg`, width: 1200, height: 630, alt: pageTitle },
    },
    twitter: { card: 'summary_large_image' },
  };
}

export default async function RootLayout({ params, children }: Props & { children: ReactNode }) {
  return (
    <html lang={await getLanguage(params)}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
