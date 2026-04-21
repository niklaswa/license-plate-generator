import { Country } from '@/types/plate';

export type PlateFontId =
  | 'auto'
  | 'euro-plate'
  | 'din-1451'
  | 'tratex'
  | 'charles-wright'
  | 'myriad-condensed'
  | 'sans';

export interface PlateFontDefinition {
  id: Exclude<PlateFontId, 'auto'>;
  label: string;
  cssFamily: string;
}

export interface CountryPlateFontInfo {
  officialFont: string;
  sourceNote: string;
  fallbackFontId: Exclude<PlateFontId, 'auto'>;
}

export const PLATE_FONT_DEFINITIONS: Record<Exclude<PlateFontId, 'auto'>, PlateFontDefinition> = {
  'euro-plate': {
    id: 'euro-plate',
    label: 'EuroPlate / FE-Schrift',
    cssFamily: 'EuroPlate, "DIN 1451 Mittelschrift", sans-serif',
  },
  'din-1451': {
    id: 'din-1451',
    label: 'DIN 1451',
    cssFamily: '"Alte DIN 1451", "DIN 1451 Mittelschrift", sans-serif',
  },
  tratex: {
    id: 'tratex',
    label: 'Tratex',
    cssFamily: 'Tratex, "DIN 1451 Mittelschrift", sans-serif',
  },
  'charles-wright': {
    id: 'charles-wright',
    label: 'Charles Wright',
    cssFamily: 'UKNumberPlate, "Charles Wright", sans-serif',
  },
  'myriad-condensed': {
    id: 'myriad-condensed',
    label: 'Myriad Pro Condensed',
    cssFamily: 'MyriadPro, "Myriad Pro", sans-serif',
  },
  sans: {
    id: 'sans',
    label: 'Generic Sans',
    cssFamily: 'Arial, Helvetica, sans-serif',
  },
};

// Best-effort official-font mapping used by registration/transport authorities.
// Some countries use custom government-drawn alphabets not publicly distributed
// as downloadable fonts. In those cases we store the closest openly available match.
export const COUNTRY_PLATE_FONTS: Record<Country, CountryPlateFontInfo> = {
  D: { officialFont: 'FE-Schrift', sourceNote: 'German FZV/Fahrzeug-Zulassungsverordnung standard', fallbackFontId: 'euro-plate' },
  A: { officialFont: 'DIN 1451-based Austrian alphabet', sourceNote: 'Austrian registration style based on DIN lettering', fallbackFontId: 'din-1451' },
  B: { officialFont: 'Belgian registration alphabet (government style)', sourceNote: 'No public official TTF published', fallbackFontId: 'euro-plate' },
  BG: { officialFont: 'Bulgarian registration alphabet (state standard)', sourceNote: 'Cyrillic-compatible state style; no public font package', fallbackFontId: 'euro-plate' },
  CH: { officialFont: 'Swiss registration alphabet (cantonal standard)', sourceNote: 'No official public font file', fallbackFontId: 'din-1451' },
  HR: { officialFont: 'Croatian registration alphabet (MUP standard)', sourceNote: 'No official public font file', fallbackFontId: 'din-1451' },
  CY: { officialFont: 'Cyprus registration alphabet', sourceNote: 'Latin/Greek style, not publicly released as an official font file', fallbackFontId: 'euro-plate' },
  CZ: { officialFont: 'DIN 1451 style', sourceNote: 'Czech plates typically follow DIN-like forms', fallbackFontId: 'din-1451' },
  DK: { officialFont: 'Danish registration alphabet', sourceNote: 'State style; no official public desktop font package', fallbackFontId: 'din-1451' },
  EST: { officialFont: 'Estonian registration alphabet', sourceNote: 'National style; closest open fallback used', fallbackFontId: 'din-1451' },
  FIN: { officialFont: 'Finnish registration alphabet', sourceNote: 'National style; closest open fallback used', fallbackFontId: 'din-1451' },
  F: { officialFont: 'French SIV registration typeface', sourceNote: 'Government plate specification, not distributed as open TTF', fallbackFontId: 'din-1451' },
  GB: { officialFont: 'Charles Wright 2001', sourceNote: 'DVLA standard for UK registration marks', fallbackFontId: 'charles-wright' },
  GR: { officialFont: 'Greek registration alphabet', sourceNote: 'State-defined glyph set; no public official TTF', fallbackFontId: 'euro-plate' },
  H: { officialFont: 'Hungarian registration alphabet', sourceNote: 'State style; no public official TTF', fallbackFontId: 'din-1451' },
  IRL: { officialFont: 'Irish registration alphabet', sourceNote: 'Transport standard; no single public official desktop font', fallbackFontId: 'din-1451' },
  I: { officialFont: 'Italian registration alphabet', sourceNote: 'Motorizzazione standard style', fallbackFontId: 'din-1451' },
  LV: { officialFont: 'Latvian registration alphabet', sourceNote: 'State style; no public official TTF', fallbackFontId: 'din-1451' },
  LT: { officialFont: 'Lithuanian registration alphabet', sourceNote: 'State style; no public official TTF', fallbackFontId: 'din-1451' },
  L: { officialFont: 'Luxembourg registration alphabet', sourceNote: 'State style; no public official TTF', fallbackFontId: 'din-1451' },
  M: { officialFont: 'Maltese registration alphabet', sourceNote: 'State style; no public official TTF', fallbackFontId: 'din-1451' },
  NL: { officialFont: 'Dutch registration alphabet', sourceNote: 'RDW standard style; no official public font release', fallbackFontId: 'din-1451' },
  PL: { officialFont: 'Polish registration alphabet', sourceNote: 'Legal regulation defines character forms', fallbackFontId: 'din-1451' },
  P: { officialFont: 'Portuguese registration alphabet', sourceNote: 'IMT registration style', fallbackFontId: 'din-1451' },
  RO: { officialFont: 'Romanian registration alphabet', sourceNote: 'State style; no public official TTF', fallbackFontId: 'din-1451' },
  SK: { officialFont: 'Slovak registration alphabet', sourceNote: 'State style; no public official TTF', fallbackFontId: 'din-1451' },
  SLO: { officialFont: 'Slovenian registration alphabet', sourceNote: 'State style; no public official TTF', fallbackFontId: 'din-1451' },
  E: { officialFont: 'Spanish registration alphabet', sourceNote: 'DGT standard style', fallbackFontId: 'din-1451' },
  N: { officialFont: 'Norwegian registration alphabet', sourceNote: 'Official style approximated with condensed sans in this app', fallbackFontId: 'myriad-condensed' },
  S: { officialFont: 'Swedish registration alphabet (Transportstyrelsen)', sourceNote: 'Closest public match is Tratex', fallbackFontId: 'tratex' },
  FL: { officialFont: 'Liechtenstein registration alphabet', sourceNote: 'State style; no public official TTF', fallbackFontId: 'din-1451' },
};

export function getPlateFontFamily(country: Country, selectedFont: PlateFontId): string {
  const resolved = selectedFont === 'auto'
    ? COUNTRY_PLATE_FONTS[country].fallbackFontId
    : selectedFont;

  return PLATE_FONT_DEFINITIONS[resolved].cssFamily;
}
