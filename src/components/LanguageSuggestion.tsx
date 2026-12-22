'use client';

import { useState } from 'react';
import { useHydrated } from '@/hooks/useHydrated';
import { LANGUAGES, type Language } from '@/i18n/languages';
import { getPreferredLanguage, rememberLanguage } from '@/lib/languageChoice';
import { LanguageLink } from './LanguageLink';

interface Props {
  language: Language;
  closeLabel: string;
}

/** Offers the visitor's language instead of redirecting, which would lock out crawlers. */
export function LanguageSuggestion({ language, closeLabel }: Props) {
  const hydrated = useHydrated();
  const [closed, setClosed] = useState(false);
  const preferred = hydrated && !closed ? getPreferredLanguage() : undefined;
  if (!preferred || preferred === language) return null;

  const close = () => {
    rememberLanguage(language);
    setClosed(true);
  };
  return (
    <div className="border-t border-line bg-field px-4">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
        <LanguageLink language={preferred} className="py-3 font-bold text-accent underline underline-offset-4">
          {LANGUAGES[preferred].suggestion}
        </LanguageLink>
        <button type="button" aria-label={closeLabel} onClick={close} className="-mr-3 size-11 shrink-0 cursor-pointer text-xl text-muted hover:text-ink">
          ×
        </button>
      </div>
    </div>
  );
}
