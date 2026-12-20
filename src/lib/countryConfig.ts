import { Country, GermanPlateConfig } from '@/types/plate';

/**
 * Central, data-driven registry for country-specific behaviour.
 *
 * Previously this information was scattered across `PlateGenerator` as a mix of
 * `switch` statements, nested ternaries and `[...].includes(country)` checks.
 * Keeping it in one place makes it obvious what differs per country and removes
 * the risk of the various copies drifting apart.
 */

/** Flag emoji for each supported country, shown in the country selector. */
export const COUNTRY_FLAGS: Record<Country, string> = {
  D: '🇩🇪', A: '🇦🇹', B: '🇧🇪', BG: '🇧🇬', CH: '🇨🇭', HR: '🇭🇷', CY: '🇨🇾',
  CZ: '🇨🇿', DK: '🇩🇰', EST: '🇪🇪', FIN: '🇫🇮', F: '🇫🇷', GB: '🇬🇧', GR: '🇬🇷',
  H: '🇭🇺', IRL: '🇮🇪', I: '🇮🇹', LV: '🇱🇻', LT: '🇱🇹', L: '🇱🇺', M: '🇲🇹',
  N: '🇳🇴', NL: '🇳🇱', PL: '🇵🇱', P: '🇵🇹', RO: '🇷🇴', SK: '🇸🇰', SLO: '🇸🇮',
  E: '🇪🇸', S: '🇸🇪', FL: '🇱🇮',
};

/** Free-text country input specs (city code + combination) driven declaratively. */
export interface CountryTextFieldSpec {
  field: 'cityCode' | 'plateText';
  label: string;
  maxLength: number;
  placeholder: string;
}

export const COUNTRY_TEXT_FIELDS: Partial<Record<Country, CountryTextFieldSpec[]>> = {
  A: [
    { field: 'cityCode', label: 'Bezirkskennzeichen', maxLength: 3, placeholder: 'W, WU, N...' },
    { field: 'plateText', label: 'Buchstaben- und Zahlenkombination', maxLength: 7, placeholder: 'AB12345' },
  ],
  HR: [
    { field: 'cityCode', label: 'Stadtkennzeichen', maxLength: 3, placeholder: 'ZG, ST...' },
    { field: 'plateText', label: 'Buchstaben- und Zahlenkombination', maxLength: 7, placeholder: 'ABC123' },
  ],
  H: [
    { field: 'cityCode', label: 'Stadtkennzeichen', maxLength: 3, placeholder: 'BP, DE...' },
    { field: 'plateText', label: 'Buchstaben- und Zahlenkombination', maxLength: 7, placeholder: 'ABC123' },
  ],
  SK: [
    { field: 'cityCode', label: 'Bezirkskennzeichen', maxLength: 2, placeholder: 'BA, KE...' },
    { field: 'plateText', label: 'Buchstaben- und Zahlenkombination', maxLength: 7, placeholder: 'ABC123' },
  ],
  FL: [
    { field: 'plateText', label: 'Kennzeichen', maxLength: 6, placeholder: '12345' },
  ],
};

/** Default colours and right-band text applied when a country is selected. */
export interface CountryVisualDefaults {
  fontColor: string;
  backgroundColor: string;
  rightBandText: string;
}

const WHITE_PLATE: CountryVisualDefaults = {
  fontColor: '#000000',
  backgroundColor: '#FFFFFF',
  rightBandText: '',
};

/**
 * Per-country visual defaults. Countries that use the standard white plate with
 * black text are omitted and fall back to {@link WHITE_PLATE}.
 */
const VISUAL_DEFAULT_OVERRIDES: Partial<Record<Country, CountryVisualDefaults>> = {
  FL: { fontColor: '#FFFFFF', backgroundColor: '#000000', rightBandText: '' }, // Liechtenstein – black
  NL: { fontColor: '#000000', backgroundColor: '#F7D117', rightBandText: '' }, // Netherlands – yellow
  L: { fontColor: '#000000', backgroundColor: '#FCD116', rightBandText: '' }, // Luxembourg – yellow
  CY: { fontColor: '#000000', backgroundColor: '#F4C430', rightBandText: '' }, // Cyprus – yellow
  GB: { fontColor: '#000000', backgroundColor: '#F7D117', rightBandText: '' }, // UK – yellow rear plate
  B: { fontColor: '#C8102E', backgroundColor: '#FFFFFF', rightBandText: '' }, // Belgium – red text
  F: { fontColor: '#000000', backgroundColor: '#FFFFFF', rightBandText: '75' }, // France – region band
  I: { fontColor: '#000000', backgroundColor: '#FFFFFF', rightBandText: 'RM' }, // Italy – region band
};

export function getCountryDefaults(country: Country): CountryVisualDefaults {
  return VISUAL_DEFAULT_OVERRIDES[country] ?? WHITE_PLATE;
}

/**
 * Default state / region code selected when switching to a country. Germany and
 * every other country without a dedicated region picker fall back to `'NW'`.
 */
const DEFAULT_STATE_OVERRIDES: Partial<Record<Country, string>> = {
  A: 'W', // Wien
  H: 'HU',
  SK: 'SK',
  FL: 'FL',
  HR: 'HR',
  CH: 'ZH', // Zürich
};

export function getDefaultState(country: Country): string {
  return DEFAULT_STATE_OVERRIDES[country] ?? 'NW';
}

/**
 * Austrian plates default to the "EV green" font colour. This exact value is
 * used to detect (and reset) the automatic colour when leaving Austria.
 */
export const AUSTRIA_GREEN = '#008351';

/** Countries whose main input is a single free-text field (no coat-of-arms cityCode split). */
export const FREE_TEXT_COUNTRIES: readonly Country[] = ['A', 'HR', 'H', 'SK', 'FL'];

/** Countries that render a coat of arms / emblem instead of a plain text plate. */
export const COAT_OF_ARMS_COUNTRIES: readonly Country[] = ['D', 'A', 'H', 'SK', 'CH', 'FL', 'HR'];

/** Countries that show a coloured right-hand band with a region code. */
export const RIGHT_BAND_COUNTRIES: readonly Country[] = ['F', 'I', 'P'];

/**
 * Builds the partial config patch applied when the user switches country. This
 * centralises the special-case resets (Swiss canton codes, Danish variants,
 * Danish/normal default text) that used to live inline in the change handler.
 */
export function getCountrySwitchPatch(
  prev: GermanPlateConfig,
  nextCountry: Country,
  danishDefaults: Pick<GermanPlateConfig, 'danishVariant' | 'danishPlateType'>,
): Partial<GermanPlateConfig> {
  const defaults = getCountryDefaults(nextCountry);
  const isCH = nextCountry === 'CH';
  const isDK = nextCountry === 'DK';

  return {
    country: nextCountry,
    fontColor: defaults.fontColor,
    backgroundColor: defaults.backgroundColor,
    rightBandText: defaults.rightBandText,
    state: getDefaultState(nextCountry) as GermanPlateConfig['state'],
    cityCode: isCH ? 'ZH' : prev.cityCode,
    numbers: isCH ? '123456' : prev.numbers,
    danishVariant: isDK ? danishDefaults.danishVariant : prev.danishVariant,
    danishPlateType: isDK ? danishDefaults.danishPlateType : prev.danishPlateType,
    plateText: isDK ? 'AB12345' : prev.plateText,
  };
}
