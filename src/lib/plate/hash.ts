import { createConfig } from './config';
import { COUNTRIES, sanitizeText, type TextKey } from './countries';
import { REGIONS } from './regions';
import {
  COUNTRY_CODES, DANISH_SIZES, FONT_CHOICES, PLATE_EFFECTS, PLATE_STYLES, PLATE_WIDTHS, SUFFIXES, type CountryCode, type PlateConfig,
} from './types';

/**
 * The whole configuration is stored in the URL hash so plates can be shared.
 * These parameter names are public: links that people already shared must keep
 * working, so don't rename them or change what a missing one means.
 */
const TEXT_PARAMS: Record<TextKey, string> = {
  code: 'code',
  letters: 'letters',
  numbers: 'numbers',
  text: 'text',
  rightBand: 'rightBand',
  bandYear: 'bandYear',
};

/**
 * Countries whose coats of arms could be chosen from the start.
 * For all others, a missing parameter means that the plate has none.
 */
const ALWAYS_HAD_REGIONS: readonly CountryCode[] = ['D', 'A', 'CH'];

const DEFAULT_TEXT_COLOR = '#000000';
const DEFAULT_BACKGROUND_COLOR = '#FFFFFF';

export function configToHash(config: PlateConfig): string {
  const params = new URLSearchParams();
  params.set('country', config.country);
  for (const { key } of COUNTRIES[config.country].fields(config)) {
    params.set(TEXT_PARAMS[key], config[key]);
  }
  if (config.region) params.set('state', config.region);
  if (!config.showEmblem) params.set('wappen', '0');
  else if (config.country === 'LT') params.set('wappen', '1');

  if (COUNTRIES[config.country].yearSticker) {
    if (!config.showInspection) params.set('hu', '0');
    else if (config.country !== 'D') params.set('hu', '1');
    params.set('huYear', String(config.inspectionYear));
    params.set('huMonth', String(config.inspectionMonth));
  }
  if (config.country === 'D') {
    if (config.suffix) params.set('suffix', config.suffix);
    params.set('city', config.city);
    if (config.season) {
      params.set('seasonStart', String(config.season.start));
      params.set('seasonEnd', String(config.season.end));
    }
  }
  if (config.personalized) params.set('plateType', 'personalized');
  if (config.ukFlag) params.set('ukFlag', '1');
  if (config.evStrip) params.set('ev', '1');
  if (config.danishClassic) params.set('dkStyle', 'classic');
  if (config.danishSize !== 'type1') params.set('dkType', config.danishSize);

  if (config.font !== 'auto') params.set('fontType', config.font);
  if (config.width !== 'standard') params.set('width', config.width);
  if (config.style !== 'normal') params.set('style', config.style);
  if (config.effects.length > 0) params.set('effects', config.effects.join(','));
  if (config.textColor !== DEFAULT_TEXT_COLOR) params.set('fontColor', config.textColor);
  if (config.backgroundColor !== DEFAULT_BACKGROUND_COLOR) params.set('bgColor', config.backgroundColor);
  return params.toString();
}

export function parseHash(hash: string): PlateConfig {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  if (params.size === 0) return createConfig('D');

  const country = oneOf(COUNTRY_CODES, params.get('country'), 'D');
  const base = createConfig(country);
  const seasonStart = month(params.get('seasonStart'));
  const seasonEnd = month(params.get('seasonEnd'));
  const region = params.get('state');
  const showEmblem = country === 'LT' ? params.get('wappen') === '1' : params.get('wappen') !== '0';

  const config: PlateConfig = {
    ...base,
    code: params.get('code')?.toUpperCase() ?? base.code,
    bandYear: '', // older links don't have it
    suffix: oneOf(SUFFIXES, params.get('suffix'), ''),
    personalized: params.get('plateType') === 'personalized',
    region: region && REGIONS[country]?.[region] ? region : ALWAYS_HAD_REGIONS.includes(country) ? base.region : '',
    city: params.get('city')?.slice(0, MAX_CITY_LENGTH) ?? base.city,
    showEmblem,
    showInspection: showsInspection(country, params.get('hu'), showEmblem),
    inspectionYear: year(params.get('huYear')) ?? base.inspectionYear,
    inspectionMonth: month(params.get('huMonth')) ?? base.inspectionMonth,
    season: country === 'D' && seasonStart && seasonEnd ? { start: seasonStart, end: seasonEnd } : null,
    ukFlag: params.get('ukFlag') === '1',
    evStrip: params.get('ev') === '1',
    danishClassic: params.get('dkStyle') === 'classic',
    danishSize: oneOf(DANISH_SIZES, params.get('dkType'), 'type1'),
    font: oneOf(FONT_CHOICES, params.get('fontType'), 'auto'),
    width: oneOf(PLATE_WIDTHS, params.get('width'), 'standard'),
    style: oneOf(PLATE_STYLES, params.get('style'), 'normal'),
    effects: PLATE_EFFECTS.filter((effect) => params.get('effects')?.split(',').includes(effect)),
    textColor: color(params.get('fontColor')) ?? DEFAULT_TEXT_COLOR,
    backgroundColor: color(params.get('bgColor')) ?? DEFAULT_BACKGROUND_COLOR,
  };

  // Which fields exist can depend on the values above (e.g. military plates).
  for (const field of COUNTRIES[country].fields(config)) {
    const value = params.get(TEXT_PARAMS[field.key]);
    if (value !== null) config[field.key] = sanitizeText(field, value);
  }
  return config;
}

function showsInspection(country: CountryCode, value: string | null, showEmblem: boolean): boolean {
  if (country === 'D' || !COUNTRIES[country].yearSticker) return value !== '0';
  // One setting used to control both Czech stickers.
  if (country === 'CZ' && value === null) return showEmblem;
  return value === '1';
}

export const MAX_CITY_LENGTH = 35;

function oneOf<T extends string>(values: readonly T[], value: string | null, fallback: T): T {
  return values.find((candidate) => candidate === value) ?? fallback;
}

function month(value: string | null): number | null {
  const number = Number(value);
  return Number.isInteger(number) && number >= 1 && number <= 12 ? number : null;
}

function year(value: string | null): number | null {
  return value && /^\d{4}$/.test(value) ? Number(value) : null;
}

function color(value: string | null): string | null {
  return value && isHexColor(value) ? value : null;
}

export function isHexColor(value: string): boolean {
  return /^#[0-9a-f]{6}$/i.test(value);
}
