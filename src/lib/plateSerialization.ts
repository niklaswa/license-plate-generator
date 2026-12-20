import {
  GermanPlateConfig,
  GermanState,
  AustrianState,
  PlateWidth,
  PlateSuffix,
  PlateStyle,
  PlateType,
  Country,
  DanishVariant,
  DanishPlateType,
} from '@/types/plate';
import { PlateFontId } from '@/lib/plateFonts';

export const CURRENT_YEAR = new Date().getFullYear();

export const DEFAULT_CONFIG: GermanPlateConfig = {
  cityCode: 'N',
  letters: 'IK',
  numbers: '745',
  suffix: 'E',
  showStatePlakette: true,
  showHUPlakette: true,
  state: 'NW',
  city: 'Landeshauptstadt Düsseldorf',
  huYear: CURRENT_YEAR + 2,
  huMonth: 7,
  width: 'standard',
  plateStyle: 'normal',
  plateType: 'normal',
  country: 'D',
  fontColor: '#000000',
  backgroundColor: '#FFFFFF',
  plateText: 'NIKLAS',
  rightBandText: '',
  seasonalPlate: null,
  showUKFlag: false,
  isEV: false,
  danishVariant: 'eu',
  danishPlateType: 'type1',
  plateFont: 'auto',
};

/** Parse an integer from a URL param, falling back to a default on NaN/missing. */
function parseIntParam(value: string | null, fallback: number): number {
  if (value === null) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? fallback : parsed;
}

/** Read a plate config from the current URL hash (client-side only). */
export function parseConfigFromHash(): GermanPlateConfig {
  if (typeof window === 'undefined') return DEFAULT_CONFIG;

  const params = new URLSearchParams(window.location.hash.slice(1));

  const seasonalStart = params.get('seasonStart');
  const seasonalEnd = params.get('seasonEnd');
  const seasonalPlate = seasonalStart && seasonalEnd
    ? { startMonth: parseIntParam(seasonalStart, 3), endMonth: parseIntParam(seasonalEnd, 10) }
    : null;

  const dkStyleParam = params.get('dkStyle');
  const dkTypeParam = params.get('dkType');
  const danishVariant: DanishVariant = dkStyleParam === 'classic' || dkStyleParam === 'eu'
    ? dkStyleParam
    : DEFAULT_CONFIG.danishVariant;
  const danishPlateType: DanishPlateType = dkTypeParam === 'type3' || dkTypeParam === 'type1'
    ? dkTypeParam
    : DEFAULT_CONFIG.danishPlateType;

  return {
    cityCode: params.get('code') || DEFAULT_CONFIG.cityCode,
    letters: params.get('letters') || DEFAULT_CONFIG.letters,
    numbers: params.get('numbers') || DEFAULT_CONFIG.numbers,
    suffix: (params.get('suffix') as PlateSuffix) || DEFAULT_CONFIG.suffix,
    showStatePlakette: params.get('wappen') !== '0',
    showHUPlakette: params.get('hu') !== '0',
    state: (params.get('state') as GermanState | AustrianState) || DEFAULT_CONFIG.state,
    city: params.get('city') || DEFAULT_CONFIG.city,
    huYear: parseIntParam(params.get('huYear'), DEFAULT_CONFIG.huYear),
    huMonth: parseIntParam(params.get('huMonth'), DEFAULT_CONFIG.huMonth),
    width: (params.get('width') as PlateWidth) || DEFAULT_CONFIG.width,
    plateStyle: (params.get('style') as PlateStyle) || DEFAULT_CONFIG.plateStyle,
    plateType: (params.get('plateType') as PlateType) || DEFAULT_CONFIG.plateType,
    country: (params.get('country') as Country) || DEFAULT_CONFIG.country,
    fontColor: params.get('fontColor') || DEFAULT_CONFIG.fontColor,
    backgroundColor: params.get('bgColor') || DEFAULT_CONFIG.backgroundColor,
    plateText: params.get('text') || DEFAULT_CONFIG.plateText,
    rightBandText: params.get('rightBand') || DEFAULT_CONFIG.rightBandText,
    seasonalPlate,
    showUKFlag: params.get('ukFlag') === '1',
    isEV: params.get('ev') === '1',
    danishVariant,
    danishPlateType,
    plateFont: (params.get('fontType') as PlateFontId) || DEFAULT_CONFIG.plateFont,
  };
}

/** Serialise a plate config into a compact URL hash string. */
export function configToHash(config: GermanPlateConfig): string {
  const params = new URLSearchParams();
  params.set('code', config.cityCode);
  params.set('letters', config.letters);
  params.set('numbers', config.numbers);
  if (config.suffix) params.set('suffix', config.suffix);
  if (!config.showStatePlakette) params.set('wappen', '0');
  if (!config.showHUPlakette) params.set('hu', '0');
  params.set('state', config.state);
  params.set('city', config.city);
  params.set('huYear', String(config.huYear));
  params.set('huMonth', String(config.huMonth));
  if (config.width !== 'standard') params.set('width', config.width);
  if (config.plateStyle !== 'normal') params.set('style', config.plateStyle);
  if (config.plateType !== 'normal') params.set('plateType', config.plateType);
  if (config.country !== 'D') params.set('country', config.country);
  if (config.fontColor !== '#000000') params.set('fontColor', config.fontColor);
  if (config.backgroundColor !== '#FFFFFF') params.set('bgColor', config.backgroundColor);
  if (config.plateText) params.set('text', config.plateText);
  if (config.rightBandText) params.set('rightBand', config.rightBandText);
  if (config.seasonalPlate) {
    params.set('seasonStart', String(config.seasonalPlate.startMonth));
    params.set('seasonEnd', String(config.seasonalPlate.endMonth));
  }
  if (config.showUKFlag) params.set('ukFlag', '1');
  if (config.isEV) params.set('ev', '1');
  if (config.danishVariant !== DEFAULT_CONFIG.danishVariant) params.set('dkStyle', config.danishVariant);
  if (config.danishPlateType !== DEFAULT_CONFIG.danishPlateType) params.set('dkType', config.danishPlateType);
  if (config.plateFont !== DEFAULT_CONFIG.plateFont) params.set('fontType', config.plateFont);
  return params.toString();
}
