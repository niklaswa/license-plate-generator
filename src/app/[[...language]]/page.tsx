import type { ReactNode } from 'react';
import { LanguageMenu } from '@/components/LanguageMenu';
import { LanguageSuggestion } from '@/components/LanguageSuggestion';
import { PlateGenerator } from '@/components/PlateGenerator';
import { getTranslations, type Language, type Translations } from '@/i18n';
import { DEFAULT_LANGUAGE, isLanguage, languagePath } from '@/i18n/languages';
import { getCountryNames } from '@/lib/plate/countryNames';
import { REPOSITORY, SITE_URL } from '@/lib/site';

const TESLA_REFERRAL = 'https://ts.la/niklas82130';
const COATS_OF_ARMS = 'https://commons.wikimedia.org/wiki/Category:Coats_of_arms_of_states_of_Germany';

export default async function Home({ params }: { params: Promise<{ language?: string[] }> }) {
  const code = (await params).language?.[0];
  const language = isLanguage(code) ? code : DEFAULT_LANGUAGE;
  const t = getTranslations(language);

  return (
    <>
      <StructuredData t={t} language={language} />
      <header className="mx-auto flex max-w-5xl items-start justify-between gap-4 px-4 py-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">{t.pageTitle}</h1>
          <p className="mt-1 max-w-prose text-pretty text-muted">{t.intro}</p>
        </div>
        <LanguageMenu label={t.language} language={language} />
      </header>
      <LanguageSuggestion language={language} closeLabel={t.close} />

      <main>
        <PlateGenerator t={t} language={language} />
        <div className="mx-auto max-w-5xl space-y-12 px-4 pt-4 pb-14">
          <TextSection title={t.guideTitle}>
            <ol className="list-decimal space-y-3 pl-5 marker:font-bold marker:text-accent">
              {t.guideSteps.map((step) => <li key={step} className="pl-2">{step}</li>)}
            </ol>
            <p>{t.guideNote}</p>
          </TextSection>
          <TextSection title={t.aboutTitle}>
            {t.about.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </TextSection>
          <TextSection title={t.countriesTitle}>
            <p>{t.countriesIntro}</p>
            <ul className="columns-2 gap-x-8 sm:columns-3">
              {getCountryNames(language).map(({ code, name }) => <li key={code} className="py-0.5">{name}</li>)}
            </ul>
          </TextSection>
        </div>
      </main>

      <footer className="border-t border-line px-4 py-6 text-sm text-muted">
        <div className="mx-auto flex max-w-5xl flex-wrap justify-between gap-x-6 gap-y-2">
          <FooterLink href={COATS_OF_ARMS}>{t.attribution}</FooterLink>
          <div className="flex gap-6">
            <FooterLink href={REPOSITORY}>GitHub</FooterLink>
            <FooterLink href={TESLA_REFERRAL}>Tesla</FooterLink>
          </div>
        </div>
      </footer>
    </>
  );
}

function TextSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="max-w-prose space-y-4 text-pretty">
      <h2 className="text-xl font-bold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

function FooterLink({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:text-ink hover:underline">
      {children}
    </a>
  );
}

/** Tells search engines that this is a free web app, see schema.org/WebApplication. */
function StructuredData({ t, language }: { t: Translations; language: Language }) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: t.pageTitle,
    description: t.metaDescription,
    url: SITE_URL + languagePath(language),
    image: `${SITE_URL}/og/${language}.jpg`,
    inLanguage: language,
    applicationCategory: 'DesignApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR' },
    sameAs: REPOSITORY,
  };
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
  );
}
