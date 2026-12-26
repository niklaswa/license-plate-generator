import type { CountryCode, PlateConfig } from './types';

export interface Region {
  name: string;
  /** Coat of arms, relative to /public. */
  image: string;
  /** Dark logo that needs a white field on a blue band. */
  isDark?: boolean;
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

/**
 * The first two letters are the registration area on the plate. Towns other
 * than its centre put their own coat of arms on the plate.
 */
const SLOVENIAN_TOWNS = fromNames('si', {
  LJ: 'Ljubljana',
  'LJ-DOMZALE': 'Domžale',
  'LJ-KAMNIK': 'Kamnik',
  'LJ-TRBOVLJE': 'Trbovlje',
  CE: 'Celje',
  'CE-VELENJE': 'Velenje',
  GO: 'Nova Gorica',
  'GO-TOLMIN': 'Tolmin',
  KK: 'Krško',
  KP: 'Koper',
  'KP-IZOLA': 'Izola',
  'KP-PIRAN': 'Piran',
  KR: 'Kranj',
  'KR-BLED': 'Bled',
  'KR-JESENICE': 'Jesenice',
  'KR-SKOFJA-LOKA': 'Škofja Loka',
  MB: 'Maribor',
  'MB-PTUJ': 'Ptuj',
  MS: 'Murska Sobota',
  NM: 'Novo mesto',
  'NM-CRNOMELJ': 'Črnomelj',
  PO: 'Postojna',
  SG: 'Slovenj Gradec',
});

const FRENCH_REGIONS = fromNames('fr', {
  ARA: 'Auvergne-Rhône-Alpes',
  BFC: 'Bourgogne-Franche-Comté',
  BRE: 'Bretagne',
  CVL: 'Centre-Val de Loire',
  COR: 'Corse',
  GES: 'Grand Est',
  HDF: 'Hauts-de-France',
  IDF: 'Île-de-France',
  NOR: 'Normandie',
  NAQ: 'Nouvelle-Aquitaine',
  OCC: 'Occitanie',
  PDL: 'Pays de la Loire',
  PAC: 'Provence-Alpes-Côte d’Azur',
  GP: 'Guadeloupe',
  GF: 'Guyane',
  RE: 'La Réunion',
  MQ: 'Martinique',
  YT: 'Mayotte',
});

for (const code of ['ARA', 'BFC', 'PDL']) FRENCH_REGIONS[code].isDark = true;

/** The only provinces with their coat of arms on the right-hand band. */
const ITALIAN_PROVINCES = fromNames('it', {
  AO: 'Valle d’Aosta / Vallée d’Aoste',
  BZ: 'Südtirol / Alto Adige',
  TN: 'Trentino',
});

export const REGIONS: Partial<Record<CountryCode, Record<string, Region>>> = {
  D: GERMAN_STATES,
  A: AUSTRIAN_STATES,
  CH: SWISS_CANTONS,
  F: FRENCH_REGIONS,
  FIN: { AX: { name: 'Åland', image: '/coa/ax.svg' } },
  // Without one of these, it is the Union Flag.
  GB: {
    ENG: { name: 'England', image: '/flags/eng.svg' },
    SCO: { name: 'Scotland', image: '/flags/sco.svg' },
    CYM: { name: 'Cymru', image: '/flags/cym.svg' },
  },
  I: ITALIAN_PROVINCES,
  SLO: SLOVENIAN_TOWNS,
};

export function getRegion(config: PlateConfig): Region | undefined {
  return REGIONS[config.country]?.[config.region];
}
