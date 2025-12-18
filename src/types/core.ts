// ========== Core Types for License Plate Generator ==========

// Shared visual styles
export type PlateWidth = 'compact' | 'standard';
export type PlateStyle = 'normal' | '3d-black-matte' | '3d-black-glossy' | '3d-carbon-matte' | '3d-carbon-glossy';

export interface PlateVisuals {
  fontColor: string;
  backgroundColor: string;
  borderColor: string;
  borderWidth: number;
  plateWidth: PlateWidth;
  plateStyle: PlateStyle;
}

export interface PlateDimensions {
  width: number;
  height: number;
}

// Default visuals factory
export function createDefaultVisuals(overrides?: Partial<PlateVisuals>): PlateVisuals {
  return {
    fontColor: '#000000',
    backgroundColor: '#FFFFFF',
    borderColor: '#000000',
    borderWidth: 3,
    plateWidth: 'standard',
    plateStyle: 'normal',
    ...overrides,
  };
}

// ========== Country Codes ==========
export type CountryCode =
  | 'D'    // Germany
  | 'A'    // Austria
  | 'CH'   // Switzerland
  | 'DK'   // Denmark
  | 'GB'   // United Kingdom
  | 'N'    // Norway
  | 'S'    // Sweden
  | 'FL'   // Liechtenstein
  | 'F'    // France
  | 'I'    // Italy
  | 'H'    // Hungary
  | 'SK'   // Slovakia
  | 'B'    // Belgium
  | 'NL'   // Netherlands
  | 'L'    // Luxembourg
  | 'CY'   // Cyprus
  | 'PL'   // Poland
  | 'CZ'   // Czech Republic
  | 'RO'   // Romania
  | 'BG'   // Bulgaria
  | 'HR'   // Croatia
  | 'SLO'  // Slovenia
  | 'GR'   // Greece
  | 'EST'  // Estonia
  | 'FIN'  // Finland
  | 'LV'   // Latvia
  | 'LT'   // Lithuania
  | 'IRL'  // Ireland
  | 'M'    // Malta
  | 'E'    // Spain
  | 'P';   // Portugal

// Country flag emojis
export const COUNTRY_FLAGS: Record<CountryCode, string> = {
  'D': '🇩🇪',
  'A': '🇦🇹',
  'B': '🇧🇪',
  'BG': '🇧🇬',
  'CH': '🇨🇭',
  'HR': '🇭🇷',
  'CY': '🇨🇾',
  'CZ': '🇨🇿',
  'DK': '🇩🇰',
  'EST': '🇪🇪',
  'FIN': '🇫🇮',
  'F': '🇫🇷',
  'GB': '🇬🇧',
  'GR': '🇬🇷',
  'H': '🇭🇺',
  'IRL': '🇮🇪',
  'I': '🇮🇹',
  'LV': '🇱🇻',
  'LT': '🇱🇹',
  'L': '🇱🇺',
  'M': '🇲🇹',
  'N': '🇳🇴',
  'NL': '🇳🇱',
  'PL': '🇵🇱',
  'P': '🇵🇹',
  'RO': '🇷🇴',
  'SK': '🇸🇰',
  'SLO': '🇸🇮',
  'E': '🇪🇸',
  'S': '🇸🇪',
  'FL': '🇱🇮',
};

// ========== German State Types ==========
export type GermanState =
  | 'BW'   // Baden-Württemberg
  | 'BY'   // Bayern
  | 'BE'   // Berlin
  | 'BB'   // Brandenburg
  | 'HB'   // Bremen
  | 'HH'   // Hamburg
  | 'HE'   // Hessen
  | 'MV'   // Mecklenburg-Vorpommern
  | 'NI'   // Niedersachsen
  | 'NW'   // Nordrhein-Westfalen
  | 'RP'   // Rheinland-Pfalz
  | 'SL'   // Saarland
  | 'SN'   // Sachsen
  | 'ST'   // Sachsen-Anhalt
  | 'SH'   // Schleswig-Holstein
  | 'TH';  // Thüringen

export const GERMAN_STATE_NAMES: Record<GermanState, string> = {
  BW: 'Baden-Württemberg',
  BY: 'Bayern',
  BE: 'Berlin',
  BB: 'Brandenburg',
  HB: 'Bremen',
  HH: 'Hamburg',
  HE: 'Hessen',
  MV: 'Mecklenburg-Vorpommern',
  NI: 'Niedersachsen',
  NW: 'Nordrhein-Westfalen',
  RP: 'Rheinland-Pfalz',
  SL: 'Saarland',
  SN: 'Sachsen',
  ST: 'Sachsen-Anhalt',
  SH: 'Schleswig-Holstein',
  TH: 'Thüringen',
};

// ========== Austrian State Types ==========
export type AustrianState =
  | 'W'   // Wien
  | 'N'   // Niederösterreich
  | 'O'   // Oberösterreich
  | 'B'   // Burgenland
  | 'ST'  // Steiermark
  | 'K'   // Kärnten
  | 'S'   // Salzburg
  | 'T'   // Tirol
  | 'V';  // Vorarlberg

export const AUSTRIAN_STATE_NAMES: Record<AustrianState, string> = {
  W: 'Wien',
  N: 'Niederösterreich',
  O: 'Oberösterreich',
  B: 'Burgenland',
  ST: 'Steiermark',
  K: 'Kärnten',
  S: 'Salzburg',
  T: 'Tirol',
  V: 'Vorarlberg',
};

// ========== Swiss Canton Types ==========
export type SwissCanton =
  | 'AG'  // Aargau
  | 'AI'  // Appenzell Innerrhoden
  | 'AR'  // Appenzell Ausserrhoden
  | 'BE'  // Bern
  | 'BL'  // Basel-Landschaft
  | 'BS'  // Basel-Stadt
  | 'FR'  // Freiburg
  | 'GE'  // Genf
  | 'GL'  // Glarus
  | 'GR'  // Graubünden
  | 'JU'  // Jura
  | 'LU'  // Luzern
  | 'NE'  // Neuenburg
  | 'NW'  // Nidwalden
  | 'OW'  // Obwalden
  | 'SG'  // St. Gallen
  | 'SH'  // Schaffhausen
  | 'SO'  // Solothurn
  | 'SZ'  // Schwyz
  | 'TG'  // Thurgau
  | 'TI'  // Tessin
  | 'UR'  // Uri
  | 'VD'  // Waadt
  | 'VS'  // Wallis
  | 'ZG'  // Zug
  | 'ZH'; // Zürich

export const SWISS_CANTON_NAMES: Record<SwissCanton, string> = {
  AG: 'Aargau',
  AI: 'Appenzell Innerrhoden',
  AR: 'Appenzell Ausserrhoden',
  BE: 'Bern',
  BL: 'Basel-Landschaft',
  BS: 'Basel-Stadt',
  FR: 'Freiburg',
  GE: 'Genf',
  GL: 'Glarus',
  GR: 'Graubünden',
  JU: 'Jura',
  LU: 'Luzern',
  NE: 'Neuenburg',
  NW: 'Nidwalden',
  OW: 'Obwalden',
  SG: 'St. Gallen',
  SH: 'Schaffhausen',
  SO: 'Solothurn',
  SZ: 'Schwyz',
  TG: 'Thurgau',
  TI: 'Tessin',
  UR: 'Uri',
  VD: 'Waadt',
  VS: 'Wallis',
  ZG: 'Zug',
  ZH: 'Zürich',
};
