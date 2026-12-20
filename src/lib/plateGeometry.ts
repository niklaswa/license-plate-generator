import { GermanPlateConfig, PlateStyle } from '@/types/plate';

/**
 * Pure geometry & style helpers for {@link LicensePlate}. Extracted from the
 * component so the render body stays focused on layout, and so the sizing math
 * can be reasoned about (and tested) in isolation.
 */

export interface PlateStyleInfo {
  borderColor: string;
  textShadow: string;
  is3D: boolean;
  isAcrylic: boolean;
  isGlossy: boolean;
  isCarbon: boolean;
  isBlack: boolean;
}

/** Resolve border colour and embossed text-shadow for a given plate style. */
export function getPlateStyles(style: PlateStyle, scale: number): PlateStyleInfo {
  const is3D = style !== 'normal' && style !== 'acrylic';
  const isAcrylic = style === 'acrylic';
  const isGlossy = style.includes('glossy');
  const isCarbon = style.includes('carbon');
  const isBlack = style.includes('black');

  const borderColor = isAcrylic ? 'transparent' : '#000';

  // Glossy 3D gets inner edge highlights for a raised, embossed look.
  const textShadow = is3D
    ? isGlossy
      ? `
        ${-1 * scale}px ${-1 * scale}px ${0}px rgba(255,255,255,0.6),
        ${-0.5 * scale}px ${-0.5 * scale}px ${0}px rgba(255,255,255,0.4),
        ${0.5 * scale}px ${0.5 * scale}px ${0}px rgba(0,0,0,0.3),
        ${1 * scale}px ${1 * scale}px ${0}px rgba(0,0,0,0.4),
        ${2 * scale}px ${2 * scale}px ${0}px rgba(0,0,0,0.3),
        ${3 * scale}px ${3 * scale}px ${1 * scale}px rgba(0,0,0,0.2)
      `
      : `
        ${1 * scale}px ${1 * scale}px ${0}px rgba(0,0,0,0.5),
        ${2 * scale}px ${2 * scale}px ${0}px rgba(0,0,0,0.4),
        ${3 * scale}px ${3 * scale}px ${0}px rgba(0,0,0,0.3)
      `
    : 'none';

  return { borderColor, textShadow, is3D, isAcrylic, isGlossy, isCarbon, isBlack };
}

export interface CountryFeatures {
  hasRedStripes: boolean; // Austria
  hasRedBlueStripes: boolean; // Croatia
  hasRightBand: boolean; // France, Italy, Portugal
  rightBandColor: string;
  rightBandTextColor: string;
}

const RIGHT_BAND_BLUE = '#003399';

/** Visual country features (stripes / right band) — colours come from config. */
export function getCountryFeatures(country: string): CountryFeatures {
  const base: CountryFeatures = {
    hasRedStripes: false,
    hasRedBlueStripes: false,
    hasRightBand: false,
    rightBandColor: RIGHT_BAND_BLUE,
    rightBandTextColor: '#FFFFFF',
  };

  switch (country) {
    case 'A': // Austria – red stripes top & bottom
      return { ...base, hasRedStripes: true };
    case 'HR': // Croatia – red/blue stripes top & bottom
      return { ...base, hasRedBlueStripes: true };
    case 'F': // France – blue right band with region code
    case 'I': // Italy – blue right band with region code
      return { ...base, hasRightBand: true };
    default:
      return base;
  }
}

/** Base plate size in millimetres (≈ pixels at scale 1). */
export function getBasePlateSize(config: GermanPlateConfig): { width: number; height: number } {
  if (config.country === 'DK') {
    return config.danishPlateType === 'type3'
      ? { width: 240, height: 165 } // Type 3/5 square/tall
      : { width: 504, height: 120 }; // Type 1 standard Danish size
  }
  return { width: 520, height: 120 };
}

/** Minimum plate width for compact mode, sized to fit the plate content. */
export function calculateCompactWidth(config: GermanPlateConfig): number {
  if (config.country === 'DK') {
    // Danish plates have fixed physical dimensions.
    return getBasePlateSize(config).width;
  }
  const euBandWidth = 45;
  const padding = 24; // 12px on each side
  const charWidth = 42;
  const plaketteWidth = 45;
  const seasonalWidth = 37;
  const gap = 10;

  let width = euBandWidth + padding;
  width += config.cityCode.length * charWidth;

  if (config.showStatePlakette || config.showHUPlakette) {
    width += plaketteWidth + gap;
  }

  const suffixLength = config.suffix ? 1 : 0;
  const spaceWidth = 18;
  width += (config.letters.length + config.numbers.length + suffixLength) * charWidth + spaceWidth + gap;

  if (config.seasonalPlate) {
    width += seasonalWidth;
  }

  return Math.max(width, 340);
}
