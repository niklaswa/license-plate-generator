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
      <header className="mx-auto max-w-5xl px-4 py-6">
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">{t.pageTitle}</h1>
          <LanguageMenu label={t.language} language={language} />
        </div>
        <p className="mt-2 text-pretty text-muted">{t.intro}</p>
        <div className="mt-4 flex gap-2">
          <HeaderLink href={TESLA_REFERRAL} rel="sponsored noopener noreferrer">{t.teslaReferral}</HeaderLink>
          <HeaderLink href={REPOSITORY} rel="noopener noreferrer">
            <GitHubIcon />
            GitHub
          </HeaderLink>
        </div>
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
        <div className="mx-auto max-w-5xl">
          <a href={COATS_OF_ARMS} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:text-ink hover:underline">
            {t.attribution}
          </a>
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

function HeaderLink({ href, rel, children }: { href: string; rel: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel={rel}
      className="flex min-h-11 items-center gap-2 rounded-lg border border-line bg-field px-3 py-2 font-medium transition-colors duration-200 hover:border-muted"
    >
      {children}
    </a>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-5 shrink-0 fill-current" aria-hidden="true">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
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
