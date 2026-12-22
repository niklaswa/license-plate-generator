import { getIrishCounty } from './irishCounties';
import { getRegion } from './regions';
import type { CountryCode, FontChoice, PlateConfig } from './types';

/**
 * Everything that makes a country's plate different lives in this file. To add
 * a country, add its code to COUNTRY_CODES and describe it in COUNTRIES.
 */

export type PlateFont = 'EuroPlate' | 'Alte DIN 1451' | 'Tratex' | 'UKNumberPlate' | 'MyriadPro';

/** The typefaces to choose from instead of the country's own one. */
export const FONTS: Record<Exclude<FontChoice, 'auto'>, { font: PlateFont; name: string }> = {
  'euro-plate': { font: 'EuroPlate', name: 'FE-Schrift' },
  'din-1451': { font: 'Alte DIN 1451', name: 'DIN 1451' },
  tratex: { font: 'Tratex', name: 'Tratex' },
  'charles-wright': { font: 'UKNumberPlate', name: 'Charles Wright' },
  'myriad-condensed': { font: 'MyriadPro', name: 'Myriad Condensed' },
};

export function getPlateFont({ country, font }: PlateConfig): PlateFont {
  return font === 'auto' ? COUNTRIES[country].font : FONTS[font].font;
}

export type TextKey = 'code' | 'letters' | 'numbers' | 'text' | 'rightBand' | 'bandYear';

export interface TextField {
  key: TextKey;
  label: 'cityCode' | 'district' | 'letters' | 'numbers' | 'plateText' | 'lettersAndNumbers' | 'personalizedText' | 'rightBandText' | 'bandYear';
  maxLength: number;
  placeholder: string;
  allow?: 'digits' | 'alphanumeric' | 'danish';
}

/** A round German registration seal. */
export interface Seal {
  top: string;
  bottom: string;
  image: string;
}

/** Small national stickers and stamps, drawn in render/marks.ts. */
export type Mark = 'belgium' | 'bulgaria' | 'czechia' | 'greece' | 'italy' | 'malta' | 'poland';

export type PlateItem =
  | { kind: 'text'; value: string }
  | { kind: 'dot' }
  | { kind: 'mark'; mark: Mark; width: number }
  | { kind: 'emblem'; image: string; width: number; size: number; caption?: string }
  | {
      kind: 'seals';
      inspection: { year: number; month: number } | null;
      seal: Seal | null;
      /** Leaves the inspection sticker's place free if only the seal is shown. */
      keepInspectionSpace: boolean;
      /** Diplomatic plates have a dash between the two stickers. */
      dash: boolean;
    };

export interface Size {
  width: number;
  height: number;
}

export interface CountrySpec {
  /** ISO 3166 code, used for the flag and the translated name. */
  iso: string;
  /** Size of the real plate in mm. */
  size: (config: PlateConfig) => Size;
  /** Height of the capital letters in mm. */
  capHeight: (config: PlateConfig) => number;
  font: PlateFont;
  textColor: string;
  backgroundColor: string;
  /** Other colours in real use, offered as shortcuts. */
  textAlternatives?: string[];
  backgroundAlternatives?: string[];
  /** null = no visible border. */
  borderColor: string | null;
  /** In mm, 3 if not set. */
  borderWidth?: number;
  /** Distance from the edge of the plate to the border in mm. */
  borderInset?: number;
  /** Thin white edge around the border. */
  whiteEdge: boolean;
  band: 'eu' | 'norway' | 'uk' | 'none';
  hasRightBand: boolean;
  /** Two stripes each along the top and bottom edge, listed from top to bottom. */
  stripes?: { colors: [string, string]; thickness: number };
  /** What showEmblem switches on and off: a coat of arms or a small seal. */
  emblem: 'arms' | 'seal' | null;
  /** Initial values when the country is selected. */
  example: Partial<PlateConfig>;
  fields: (config: PlateConfig) => TextField[];
  /** What is printed on the plate, row by row. */
  rows: (config: PlateConfig) => PlateItem[][];
  /** Small print above the letters. */
  caption?: (config: PlateConfig) => string | null;
}

const RED = '#C8102E';
const RUBY = '#8D1D2C'; // RAL 3003
const YELLOW = '#F7D117';

/** Narrower than a normal space; the renderer knows their widths. */
export const THIN_SPACE = '\u2009';
export const HAIR_SPACE = '\u200A';

const text = (value: string): PlateItem => ({ kind: 'text', value });

const FREE_TEXT: TextField = { key: 'text', label: 'plateText', maxLength: 12, placeholder: 'AB 123 CD' };
const RIGHT_BAND: TextField = { key: 'rightBand', label: 'rightBandText', maxLength: 3, placeholder: '75' };
const BAND_YEAR: TextField = { key: 'bandYear', label: 'bandYear', maxLength: 2, placeholder: '27', allow: 'digits' };

/** Most countries: one line of free text next to the EU band. */
function country(iso: string, exampleText: string, overrides: Partial<CountrySpec> = {}): CountrySpec {
  return {
    iso,
    size: () => ({ width: 520, height: 110 }),
    capHeight: () => 75,
    font: 'Alte DIN 1451',
    textColor: '#000000',
    backgroundColor: '#FFFFFF',
    borderColor: '#000000',
    whiteEdge: true,
    band: 'eu',
    hasRightBand: false,
    emblem: null,
    example: { text: exampleText },
    fields: () => [{ ...FREE_TEXT, placeholder: exampleText }],
    rows: (config) => [[text(config.text)]],
    ...overrides,
  };
}

/** Countries with an emblem between the district code and the rest. */
function withEmblem(
  code: { label: TextField['label']; maxLength: number; example: string },
  exampleText: string,
  emblem: (config: PlateConfig) => { image: string; width: number; size: number; caption?: string } | null,
): Partial<CountrySpec> {
  return {
    emblem: 'arms',
    example: { code: code.example, text: exampleText },
    fields: () => [
      { key: 'code', label: code.label, maxLength: code.maxLength, placeholder: code.example },
      { key: 'text', label: 'lettersAndNumbers', maxLength: 7, placeholder: exampleText },
    ],
    rows: (config) => {
      const found = config.showEmblem ? emblem(config) : null;
      return [[
        text(config.code),
        ...(found ? [{ kind: 'emblem' as const, ...found }] : []),
        text(config.text),
      ]];
    },
  };
}

/** Countries with a small sticker or stamp at the first gap in the text. */
function withMark(mark: Mark, width: number, separator: ' ' | '-' = ' '): Partial<CountrySpec> {
  return {
    emblem: 'seal',
    rows: (config) => {
      const index = config.text.indexOf(separator);
      if (!config.showEmblem || index < 0) return [[text(config.text)]];
      return [[text(config.text.slice(0, index)), { kind: 'mark', mark, width }, text(config.text.slice(index + 1))]];
    },
  };
}

export const isMilitary = (config: PlateConfig) => config.country === 'D' && config.code === 'Y';

/** A numeric district code marks German diplomatic and authority plates. */
const isDiplomatic = (config: PlateConfig) => /^\d+$/.test(config.code);

const GERMANY = country('DE', '', {
  font: 'EuroPlate',
  emblem: 'arms',
  example: { code: 'N', letters: 'IK', numbers: '745', suffix: 'E', region: 'NW', city: 'Landeshauptstadt Düsseldorf' },
  fields: (config) => {
    const code: TextField = { key: 'code', label: 'cityCode', maxLength: 3, placeholder: 'M' };
    if (isMilitary(config)) {
      return [code, { key: 'numbers', label: 'numbers', maxLength: 6, placeholder: '123456' }];
    }
    return [
      code,
      { key: 'letters', label: 'letters', maxLength: 2, placeholder: 'AB' },
      { key: 'numbers', label: 'numbers', maxLength: 4, placeholder: '1234', allow: 'digits' },
    ];
  },
  rows: (config) => {
    if (isMilitary(config)) {
      return [[
        text(config.code),
        {
          kind: 'seals',
          inspection: null,
          seal: { top: 'BUNDESWEHR', bottom: 'ZULASSUNGSSTELLE', image: '/coa/de/bundesadler.svg' },
          keepInspectionSpace: false,
          dash: false,
        },
        text(config.numbers + config.suffix),
      ]];
    }

    const region = getRegion(config);
    const seal = config.showEmblem && region
      ? { top: region.name.toUpperCase(), bottom: config.city.toUpperCase(), image: region.image }
      : null;
    const inspection = config.showInspection
      ? { year: config.inspectionYear, month: config.inspectionMonth }
      : null;
    const diplomatic = isDiplomatic(config);
    return [[
      text(config.code + (diplomatic ? HAIR_SPACE : '')),
      ...(seal || inspection
        ? [{ kind: 'seals' as const, inspection, seal, keepInspectionSpace: true, dash: diplomatic && seal !== null }]
        : [text(' ')]),
      text(config.letters + HAIR_SPACE + config.numbers + config.suffix),
    ]];
  },
});

const SWITZERLAND = country('CH', '', {
  size: () => ({ width: 500, height: 110 }),
  capHeight: () => 68,
  borderColor: null,
  band: 'none',
  emblem: 'arms',
  example: { region: 'ZH', numbers: '123456' },
  fields: () => [{ key: 'numbers', label: 'numbers', maxLength: 6, placeholder: '123456', allow: 'digits' }],
  rows: (config) => {
    const emblem = (image: string | undefined): PlateItem[] =>
      config.showEmblem && image ? [{ kind: 'emblem', image, width: 48, size: 58 }] : [];
    return [[
      ...emblem('/coa/ch/CH.svg'),
      text(config.region),
      { kind: 'dot' },
      text(config.numbers.replace(/^(\d{3})(?=\d{3}$)/, `$1${HAIR_SPACE}`)),
      ...emblem(getRegion(config)?.image),
    ]];
  },
});

const DENMARK = country('DK', 'AB12345', {
  size: (config) => config.danishSize === 'type3' ? { width: 240, height: 165 } : { width: 504, height: 120 },
  capHeight: (config) => config.danishSize === 'type3' ? 58 : 75,
  borderColor: RED,
  fields: (config) => [{
    key: 'text',
    label: config.personalized ? 'personalizedText' : 'lettersAndNumbers',
    maxLength: 7,
    placeholder: config.personalized ? 'ELON' : 'AB12345',
    allow: 'danish',
  }],
  rows: (config) => {
    const letters = config.text.slice(0, 2);
    const digits = config.personalized
      ? config.text.slice(2)
      : [config.text.slice(2, 4), config.text.slice(4)].filter(Boolean).join(THIN_SPACE);
    if (config.danishSize === 'type3') return [[text(letters)], [text(digits)]];
    return [[text(config.personalized ? letters + digits : [letters, digits].filter(Boolean).join(THIN_SPACE))]];
  },
});

const SWEDEN = country('SE', 'ABC123', {
  font: 'Tratex',
  fields: (config) => config.personalized
    ? [{ key: 'text', label: 'personalizedText', maxLength: 7, placeholder: 'MYPLATE' }]
    : [{ key: 'text', label: 'lettersAndNumbers', maxLength: 6, placeholder: 'ABC123' }],
  rows: (config) => [[text(
    config.personalized ? config.text : config.text.slice(0, 3) + THIN_SPACE + config.text.slice(3, 6),
  )]],
});

export const COUNTRIES: Record<CountryCode, CountrySpec> = {
  D: GERMANY,
  A: country('AT', '', {
    size: () => ({ width: 520, height: 120 }),
    capHeight: () => 70,
    // Green marks electric cars, all others have black letters.
    textColor: '#008351',
    textAlternatives: ['#000000'],
    borderColor: null,
    borderWidth: 1,
    stripes: { colors: [RED, RED], thickness: 2.8 },
    ...withEmblem({ label: 'district', maxLength: 3, example: 'W' }, '123 AB', (config) => {
      const region = getRegion(config);
      return region ? { image: region.image, width: 42, size: 62, caption: region.name.toUpperCase() } : null;
    }),
  }),
  B: country('BE', '1-ABC-234', { textColor: RUBY, borderColor: RUBY, borderWidth: 5, ...withMark('belgium', 24, '-') }),
  BG: country('BG', 'CB 1234 AB', withMark('bulgaria', 12)),
  CH: SWITZERLAND,
  CY: country('CY', 'ABC 123', { backgroundAlternatives: [YELLOW] }),
  CZ: country('CZ', '1A2 3456', { borderWidth: 4, ...withMark('czechia', 28) }),
  DK: DENMARK,
  E: country('ES', '1234 BCD', { capHeight: () => 77 }),
  EST: country('EE', '123 ABC', { size: () => ({ width: 520, height: 113 }), capHeight: () => 77, borderWidth: 4 }),
  F: country('FR', 'AB-123-CD', {
    hasRightBand: true,
    example: { text: 'AB-123-CD', rightBand: '75' },
    fields: () => [{ ...FREE_TEXT, placeholder: 'AB-123-CD' }, RIGHT_BAND],
  }),
  FIN: country('FI', 'ABC-123', { size: () => ({ width: 442, height: 118 }), capHeight: () => 72, borderInset: 5 }),
  FL: country('LI', '12345', {
    size: () => ({ width: 500, height: 110 }),
    borderColor: null,
    textColor: '#FFFFFF',
    backgroundColor: '#000000',
    whiteEdge: false,
    band: 'none',
    emblem: 'arms',
    fields: () => [{ key: 'text', label: 'numbers', maxLength: 6, placeholder: '12345' }],
    rows: (config) => [[
      text('FL'),
      ...(config.showEmblem ? [{ kind: 'emblem' as const, image: '/coa/fl.svg', width: 42, size: 58 }] : []),
      text(config.text),
    ]],
  }),
  GB: country('GB', 'AB12 CDE', {
    font: 'UKNumberPlate',
    size: () => ({ width: 520, height: 111 }),
    capHeight: () => 79,
    // Yellow at the rear, white at the front.
    backgroundColor: YELLOW,
    backgroundAlternatives: ['#FFFFFF'],
    band: 'uk',
  }),
  GR: country('GR', 'YXB-1234', { capHeight: () => 77, borderWidth: 4, ...withMark('greece', 26, '-') }),
  H: country('HU', '', {
    capHeight: () => 77,
    backgroundAlternatives: ['#7DC67A'],
    ...withEmblem({ label: 'letters', maxLength: 3, example: 'AA' }, 'BP-022', () => ({ image: '/coa/hu.svg', width: 34, size: 46 })),
  }),
  HR: country('HR', '', {
    borderColor: null,
    borderWidth: 1,
    stripes: { colors: ['#FF0000', '#171796'], thickness: 1.5 },
    ...withEmblem({ label: 'cityCode', maxLength: 3, example: 'ZG' }, '1234-AB', () => ({ image: '/coa/hr.svg', width: 36, size: 50 })),
  }),
  I: country('IT', 'AB 123 CD', {
    ...withMark('italy', 10),
    borderColor: null,
    hasRightBand: true,
    example: { text: 'AB 123CD', rightBand: 'RM' },
    fields: () => [{ ...FREE_TEXT, placeholder: 'AB 123CD' }, { ...RIGHT_BAND, placeholder: 'RM' }, BAND_YEAR],
  }),
  IRL: country('IE', '261-D-12345', {
    font: 'UKNumberPlate',
    capHeight: () => 70,
    borderWidth: 5,
    caption: (config) => getIrishCounty(config.text)?.toUpperCase() ?? null,
  }),
  L: country('LU', 'AB 1234', { backgroundColor: '#F8BE2B' }),
  LT: country('LT', 'ABC 123'),
  LV: country('LV', 'AB-1234', { textAlternatives: ['#4A9FD8'] }),
  M: country('MT', 'ABC 123', { font: 'EuroPlate', ...withMark('malta', 20) }),
  N: country('NO', 'AB 12345', { font: 'MyriadPro', band: 'norway' }),
  NL: country('NL', 'NLX-12-R', { backgroundColor: YELLOW }),
  P: country('PT', 'AA 16 AA'),
  PL: country('PL', 'WA 12345', {
    size: () => ({ width: 520, height: 114 }),
    capHeight: () => 80,
    backgroundAlternatives: ['#A8DDA0'],
    ...withMark('poland', 18),
  }),
  RO: country('RO', 'B 123 ABC', { textAlternatives: ['#0B7A4B'] }),
  S: SWEDEN,
  SK: country('SK', '', {
    textAlternatives: ['#0B7A4B'],
    ...withEmblem({ label: 'letters', maxLength: 2, example: 'AA' }, '328 AD', () => ({ image: '/coa/sk.svg', width: 30, size: 36 })),
  }),
  SLO: country('SI', 'LJ 123-AB', { borderColor: '#6CC04A' }),
};

const FORBIDDEN: Record<NonNullable<TextField['allow']>, RegExp> = {
  digits: /[^0-9]/g,
  alphanumeric: /[^A-Z0-9]/g,
  danish: /[^A-PR-Z0-9]/g, // Denmark doesn't issue Q
};

export function sanitizeText(field: TextField, value: string): string {
  const upper = value.toUpperCase();
  const allowed = field.allow ? upper.replace(FORBIDDEN[field.allow], '') : upper;
  return Array.from(allowed).slice(0, field.maxLength).join('');
}

/** The plate's text in one line, e.g. for the file name. */
export function getPlateText(config: PlateConfig): string {
  return COUNTRIES[config.country]
    .rows(config)
    .flat()
    .map((item) => (item.kind === 'text' ? item.value : ' '))
    .join('');
}
