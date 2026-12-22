'use client';

import { useHydrated } from '@/hooks/useHydrated';
import { useLanguage } from '@/hooks/useLanguage';
import { usePlateConfig } from '@/hooks/usePlateConfig';
import { LANGUAGES, type Language, type Translations } from '@/i18n';
import { DetailSection } from './form/DetailSection';
import { LookSection } from './form/LookSection';
import { PlateSection } from './form/PlateSection';
import { Preview } from './Preview';

const REPOSITORY = 'https://github.com/niklaswa/license-plate-generator';
const TESLA_REFERRAL = 'https://ts.la/niklas82130';
const COATS_OF_ARMS = 'https://commons.wikimedia.org/wiki/Category:Coats_of_arms_of_states_of_Germany';

export function PlateGenerator() {
  const hydrated = useHydrated();
  const { t, language, setLanguage } = useLanguage();

  return (
    <>
      <header className="mx-auto flex max-w-5xl items-start justify-between gap-4 px-4 py-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t.pageTitle}</h1>
          <p className="mt-1 max-w-prose text-pretty text-muted">{t.intro}</p>
        </div>
        <LanguageSelect label={t.language} value={language} onChange={setLanguage} />
      </header>

      <main className="min-h-dvh">
        {/* The plate depends on the URL and today's date, so only the browser can draw it. */}
        {hydrated ? <Editor t={t} language={language} /> : <div className="h-64 border-y border-line bg-stage" />}
        <Guide t={t} />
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

function Editor({ t, language }: { t: Translations; language: Language }) {
  const { config, update, selectCountry, reset } = usePlateConfig();
  return (
    <>
      <Preview config={config} t={t} />
      <div className="mx-auto grid max-w-5xl gap-x-16 gap-y-10 px-4 py-10 md:grid-cols-2">
        <div className="min-w-0 space-y-10">
          <PlateSection {...{ config, update, selectCountry, reset, t, language }} />
          <DetailSection {...{ config, update, t, language }} />
        </div>
        <LookSection {...{ config, update, t }} />
      </div>
    </>
  );
}

/** How to get the image into the car. */
function Guide({ t }: { t: Translations }) {
  return (
    <section className="mx-auto max-w-5xl px-4 pt-4 pb-14">
      <h2 className="mb-4 text-xl font-bold tracking-tight">{t.guideTitle}</h2>
      <ol className="max-w-prose list-decimal space-y-3 pl-5 marker:font-bold marker:text-accent">
        {t.guideSteps.map((step) => <li key={step} className="pl-2 text-pretty">{step}</li>)}
      </ol>
    </section>
  );
}

interface LanguageSelectProps {
  label: string;
  value: Language;
  onChange: (language: Language) => void;
}

function LanguageSelect({ label, value, onChange }: LanguageSelectProps) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value as Language)}
      className="select-arrow h-11 shrink-0 cursor-pointer appearance-none rounded-lg border border-line bg-field pr-9 pl-3 transition-colors duration-200 hover:border-muted"
    >
      {Object.entries(LANGUAGES).map(([code, name]) => <option key={code} value={code}>{name}</option>)}
    </select>
  );
}

function FooterLink({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:text-ink hover:underline">
      {children}
    </a>
  );
}
