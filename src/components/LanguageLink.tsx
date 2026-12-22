'use client';

import type { MouseEvent, ReactNode } from 'react';
import { languagePath, type Language } from '@/i18n/languages';
import { rememberLanguage } from '@/lib/languageChoice';

interface Props {
  language: Language;
  current?: boolean;
  className?: string;
  children: ReactNode;
}

/** A normal link to another language that takes the plate in the URL hash along. */
export function LanguageLink({ language, current, className, children }: Props) {
  const addPlate = (event: MouseEvent<HTMLAnchorElement>) => {
    event.currentTarget.hash = window.location.hash;
  };
  return (
    <a
      href={languagePath(language)}
      hrefLang={language}
      lang={language}
      aria-current={current ? 'page' : undefined}
      // Before the click, so that opening it in a new tab works as well.
      onMouseDown={addPlate}
      onClick={(event) => {
        addPlate(event);
        rememberLanguage(language);
      }}
      className={className}
    >
      {children}
    </a>
  );
}
