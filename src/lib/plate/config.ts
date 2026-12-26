import { COUNTRIES } from './countries';
import type { CountryCode, PlateConfig } from './types';

/** A fresh plate with the country's official look and an example text. */
export function createConfig(country: CountryCode): PlateConfig {
  const spec = COUNTRIES[country];
  return {
    country,
    code: '',
    letters: '',
    numbers: '',
    suffix: '',
    text: '',
    rightBand: '',
    bandYear: country === 'I' ? String(new Date().getFullYear()).slice(-2) : '',
    personalized: false,
    region: country === 'A' ? 'W' : '',
    city: '',
    showEmblem: true,
    showInspection: true,
    inspectionYear: new Date().getFullYear() + 2,
    inspectionMonth: 7,
    season: null,
    ukFlag: false,
    evStrip: false,
    danishClassic: false,
    danishSize: 'type1',
    font: 'auto',
    width: 'standard',
    style: 'normal',
    effects: [],
    textColor: spec.textColor,
    backgroundColor: spec.backgroundColor,
    ...spec.example,
  };
}

/** Applies a change and whatever follows from it on a real plate. */
export function changeConfig(config: PlateConfig, changes: Partial<PlateConfig>): PlateConfig {
  return { ...config, ...COUNTRIES[config.country].follow?.(changes, config), ...changes };
}
