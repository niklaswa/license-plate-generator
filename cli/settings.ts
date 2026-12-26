import { changeConfig, createConfig } from '../src/lib/plate/config';
import { COUNTRIES, sanitizeText, type TextKey } from '../src/lib/plate/countries';
import { isHexColor, MAX_CITY_LENGTH } from '../src/lib/plate/hash';
import { REGIONS } from '../src/lib/plate/regions';
import {
  COUNTRY_CODES, DANISH_SIZES, FONT_CHOICES, PLATE_EFFECTS, PLATE_STYLES, PLATE_WIDTHS, SUFFIXES, type PlateConfig,
} from '../src/lib/plate/types';
import { CliError } from './errors';

type Settings = Record<string, unknown>;
/** Returns what is wrong with a value, or null. */
type Check = (value: unknown, settings: Settings) => string | null;

const oneOf = (values: readonly string[]): Check => (value) =>
  values.includes(value as string) ? null : `Valid: ${values.map((valid) => valid || '(empty)').join(', ')}`;
const isText: Check = (value) => (typeof value === 'string' ? null : 'It must be a text.');
const isBoolean: Check = (value) => (typeof value === 'boolean' ? null : 'It must be true or false.');
const isColor: Check = (value) => (typeof value === 'string' && isHexColor(value) ? null : 'It must look like #000000.');
const isInteger = (min: number, max: number): Check => (value) =>
  Number.isInteger(value) && (value as number) >= min && (value as number) <= max ? null : `It must be a number from ${min} to ${max}.`;
const isMonth = isInteger(1, 12);

/** Every setting a plate can have, with the name used in error messages. */
const SETTINGS: Record<keyof PlateConfig, { label: string; check: Check }> = {
  country: { label: 'country', check: oneOf(COUNTRY_CODES) },
  code: { label: 'city code', check: isText },
  letters: { label: 'letters', check: isText },
  numbers: { label: 'numbers', check: isText },
  suffix: { label: 'suffix', check: oneOf(SUFFIXES) },
  text: { label: 'text', check: isText },
  rightBand: { label: 'right band text', check: isText },
  bandYear: { label: 'right band year', check: isText },
  personalized: { label: 'personalized', check: isBoolean },
  region: {
    label: 'state',
    check: (value, { country }) => {
      const regions = Object.keys(REGIONS[country as PlateConfig['country']] ?? {});
      if (regions.length === 0) return value === '' ? null : `${country} plates have no state.`;
      const isOptional = !['D', 'A', 'CH'].includes(country as string);
      return oneOf(isOptional ? ['', ...regions] : regions)(value, {});
    },
  },
  city: {
    label: 'city',
    check: (value) => isText(value, {}) ?? ((value as string).length > MAX_CITY_LENGTH ? `At most ${MAX_CITY_LENGTH} characters.` : null),
  },
  showEmblem: { label: 'showEmblem', check: isBoolean },
  showInspection: { label: 'showInspection', check: isBoolean },
  inspectionYear: { label: 'inspection year', check: isInteger(1000, 9999) },
  inspectionMonth: { label: 'inspection month', check: isMonth },
  season: {
    label: 'season',
    check: (value) => {
      if (value === null) return null;
      const { start, end } = value as { start?: unknown; end?: unknown };
      return isMonth(start, {}) ?? isMonth(end, {});
    },
  },
  ukFlag: { label: 'ukFlag', check: isBoolean },
  evStrip: { label: 'evStrip', check: isBoolean },
  danishClassic: { label: 'Danish variant', check: isBoolean },
  danishSize: { label: 'Danish plate type', check: oneOf(DANISH_SIZES) },
  font: { label: 'font', check: oneOf(FONT_CHOICES) },
  width: { label: 'width', check: oneOf(PLATE_WIDTHS) },
  style: { label: 'plate style', check: oneOf(PLATE_STYLES) },
  effects: {
    label: 'effects',
    check: (value) => (Array.isArray(value) && value.every((effect) => PLATE_EFFECTS.includes(effect)) ? null : `Valid: ${PLATE_EFFECTS.join(', ')}`),
  },
  textColor: { label: 'font color', check: isColor },
  backgroundColor: { label: 'background color', check: isColor },
};

const TEXT_KEYS: TextKey[] = ['code', 'letters', 'numbers', 'text', 'rightBand', 'bandYear'];

/**
 * Completes the given settings with the country's official look. Anything that
 * doesn't fit is an error instead of being corrected silently: whoever uses the
 * images as training data relies on them showing exactly what was asked for.
 */
export function createPlate(given: unknown): PlateConfig {
  if (typeof given !== 'object' || given === null || Array.isArray(given)) throw new CliError('The plate settings must be an object.');
  const settings: Settings = Object.fromEntries(Object.entries(given).filter(([, value]) => value !== undefined));
  if (!settings.country) throw new CliError('Country (--country, -c) is required.');

  const problems = Object.entries(settings).flatMap(([key, value]) => {
    if (!Object.hasOwn(SETTINGS, key)) return [`Unknown setting "${key}". Valid: ${Object.keys(SETTINGS).join(', ')}`];
    const { label, check } = SETTINGS[key as keyof PlateConfig];
    const problem = check(value, settings);
    return problem ? [`Invalid ${label} ${JSON.stringify(value)}. ${problem}`] : [];
  });
  if (problems.length > 0) throw new CliError(problems.join('\n'));

  const base = createConfig(settings.country as PlateConfig['country']);
  // The example plate only appears if nothing of it was replaced.
  const isExample = !['code', 'letters', 'numbers', 'text', 'suffix', 'region'].some((key) => key in settings);
  const blank = { code: '', letters: '', numbers: '', text: '', suffix: '' as const, city: '' };
  const config = changeConfig({ ...base, ...(isExample ? {} : blank) }, settings);
  checkTexts(config, settings);
  return config;
}

function checkTexts(config: PlateConfig, settings: Settings) {
  const fields = COUNTRIES[config.country].fields(config);
  for (const key of TEXT_KEYS) {
    if (!(key in settings) || config[key] === '') continue;
    const { label } = SETTINGS[key];
    const field = fields.find((candidate) => candidate.key === key);
    if (!field) {
      const names = fields.map((candidate) => SETTINGS[candidate.key].label).join(', ');
      throw new CliError(`These ${config.country} plates have no ${label}. They have: ${names}`);
    }
    const accepted = sanitizeText(field, config[key]);
    const withoutSpaces = (value: string) => value.toUpperCase().replace(/\s/g, '');
    if (withoutSpaces(accepted) !== withoutSpaces(config[key])) {
      const kind = field.allow === 'digits' ? 'digits' : field.allow ? 'letters and digits' : 'characters';
      throw new CliError(`Invalid ${label} "${config[key]}". At most ${field.maxLength} ${kind}, for example "${field.placeholder}".`);
    }
    config[key] = accepted;
  }
}
