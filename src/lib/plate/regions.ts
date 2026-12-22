import type { CountryCode, PlateConfig } from './types';

export interface Region {
  name: string;
  /** Coat of arms, relative to /public. */
  image: string;
}

const german = (name: string, file: string): Region => ({ name, image: `/coa/de/${file}.svg` });

const GERMAN_STATES: Record<string, Region> = {
  BW: german('Baden-Württemberg', 'baden-wuerttemberg'),
  BY: german('Bayern', 'bayern'),
  BE: german('Berlin', 'berlin'),
  BB: german('Brandenburg', 'brandenburg'),
  HB: german('Bremen', 'bremen'),
  HH: german('Hamburg', 'hamburg'),
  HE: german('Hessen', 'hessen'),
  MV: german('Mecklenburg-Vorpommern', 'mecklenburg-vorpommern'),
  NI: german('Niedersachsen', 'niedersachsen'),
  NW: german('Nordrhein-Westfalen', 'nordrhein-westfalen'),
  RP: german('Rheinland-Pfalz', 'rheinland-pfalz'),
  SL: german('Saarland', 'saarland'),
  SN: german('Sachsen', 'sachsen'),
  ST: german('Sachsen-Anhalt', 'sachsen-anhalt'),
  SH: german('Schleswig-Holstein', 'schleswig-holstein'),
  TH: german('Thüringen', 'thueringen'),
};

function fromNames(folder: string, names: Record<string, string>): Record<string, Region> {
  return Object.fromEntries(
    Object.entries(names).map(([code, name]) => [code, { name, image: `/coa/${folder}/${code}.svg` }]),
  );
}

const AUSTRIAN_STATES = fromNames('at', {
  B: 'Burgenland',
  K: 'Kärnten',
  N: 'Niederösterreich',
  O: 'Oberösterreich',
  S: 'Salzburg',
  ST: 'Steiermark',
  T: 'Tirol',
  V: 'Vorarlberg',
  W: 'Wien',
});

const SWISS_CANTONS = fromNames('ch', {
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
});

export const REGIONS: Partial<Record<CountryCode, Record<string, Region>>> = {
  D: GERMAN_STATES,
  A: AUSTRIAN_STATES,
  CH: SWISS_CANTONS,
};

export function getRegion(config: PlateConfig): Region | undefined {
  return REGIONS[config.country]?.[config.region];
}
