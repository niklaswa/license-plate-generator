'use client';

import { useHydrated } from '@/hooks/useHydrated';
import { usePlateConfig } from '@/hooks/usePlateConfig';
import type { Language, Translations } from '@/i18n';
import { DetailSection } from './form/DetailSection';
import { LookSection } from './form/LookSection';
import { PlateSection } from './form/PlateSection';
import { Preview } from './Preview';

interface Props {
  t: Translations;
  language: Language;
}

export function PlateGenerator(props: Props) {
  const hydrated = useHydrated();
  return (
    // The height keeps the text below from jumping when the form appears.
    <div className="min-h-dvh">
      {/* The plate depends on the URL and today's date, so only the browser can draw it. */}
      {hydrated ? <Editor {...props} /> : <div className="h-64 border-y border-line bg-stage" />}
    </div>
  );
}

function Editor({ t, language }: Props) {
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
