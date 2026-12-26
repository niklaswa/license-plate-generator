export const COUNTRY_CODES = [
  'D', 'A', 'B', 'BG', 'CH', 'CY', 'CZ', 'DK', 'E', 'EST', 'F', 'FIN', 'FL', 'GB', 'GR', 'H',
  'HR', 'I', 'IRL', 'L', 'LT', 'LV', 'M', 'N', 'NL', 'P', 'PL', 'RO', 'S', 'SK', 'SLO',
] as const;
export type CountryCode = (typeof COUNTRY_CODES)[number];

export const PLATE_STYLES = [
  'normal', 'acrylic', '3d-black-glossy', '3d-black-matte', '3d-carbon-glossy', '3d-carbon-matte',
] as const;
export type PlateStyle = (typeof PLATE_STYLES)[number];

/** Just for fun, in the order in which they are applied. */
export const PLATE_EFFECTS = ['scratches', 'dirt', 'bugs', 'droppings', 'rain', 'snow', 'leaf'] as const;
export type PlateEffect = (typeof PLATE_EFFECTS)[number];

/** auto = the typeface of the country's real plates */
export const FONT_CHOICES = ['auto', 'euro-plate', 'din-1451', 'tratex', 'charles-wright', 'myriad-condensed'] as const;
export type FontChoice = (typeof FONT_CHOICES)[number];

export const PLATE_WIDTHS = ['standard', 'compact'] as const;
export type PlateWidth = (typeof PLATE_WIDTHS)[number];

/** '' = none, E = electric, H = historic */
export const SUFFIXES = ['', 'E', 'H'] as const;
export type Suffix = (typeof SUFFIXES)[number];

export const DANISH_SIZES = ['type1', 'type3'] as const;
export type DanishSize = (typeof DANISH_SIZES)[number];

/** Months are 1-12. */
export interface Season {
  start: number;
  end: number;
}

export interface PlateConfig {
  country: CountryCode;

  /** District or city code in front of the emblem (D, A, H, HR, SK). */
  code: string;
  letters: string;
  numbers: string;
  suffix: Suffix;
  /** Everything that isn't split into separate fields. */
  text: string;
  /** Text on the right-hand band (F, I). */
  rightBand: string;
  /** Year of registration in the yellow circle on the right-hand band (I). */
  bandYear: string;
  /** Vanity plate without the official spacing (S, DK). */
  personalized: boolean;

  /** Federal state, canton, town etc., see regions.ts. Empty if there is none. */
  region: string;
  /** City name on the German registration seal. */
  city: string;
  showEmblem: boolean;
  /** Sticker with a year, and mostly a month (D, CZ; until some years ago EST, LT, N, S). */
  showInspection: boolean;
  inspectionYear: number;
  inspectionMonth: number;
  season: Season | null;

  ukFlag: boolean;
  evStrip: boolean;
  danishClassic: boolean;
  danishSize: DanishSize;

  font: FontChoice;
  width: PlateWidth;
  style: PlateStyle;
  effects: PlateEffect[];
  textColor: string;
  backgroundColor: string;
}
