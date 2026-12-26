import { useEffect, useState } from 'react';
import { changeConfig, createConfig } from '@/lib/plate/config';
import { configToHash, parseHash } from '@/lib/plate/hash';
import type { CountryCode, PlateConfig } from '@/lib/plate/types';

/** Browsers limit how often the URL may change, e.g. while picking a colour. */
const URL_DELAY = 200;

export type UpdatePlate = (changes: Partial<PlateConfig>) => void;

/** The plate being edited, kept in sync with the URL hash. Browser only. */
export function usePlateConfig() {
  const [config, setConfig] = useState(() => parseHash(window.location.hash));
  /** What was entered for the other countries, in case the visitor returns. */
  const [drafts] = useState(() => new Map<CountryCode, PlateConfig>());

  useEffect(() => {
    const timer = setTimeout(() => {
      window.history.replaceState(null, '', `#${configToHash(config)}`);
    }, URL_DELAY);
    return () => clearTimeout(timer);
  }, [config]);

  useEffect(() => {
    const onHashChange = () => setConfig(parseHash(window.location.hash));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const update: UpdatePlate = (changes) => setConfig((previous) => changeConfig(previous, changes));

  const selectCountry = (country: CountryCode) => {
    drafts.set(config.country, config);
    const { width, style, effects } = config;
    setConfig({ ...(drafts.get(country) ?? createConfig(country)), width, style, effects });
  };

  const reset = () => setConfig(createConfig(config.country));

  return { config, update, selectCountry, reset };
}
