/** County names printed in Irish above the number, by county code. */
const COUNTIES: Record<string, string> = {
  C: 'Corcaigh',
  CE: 'An Clár',
  CN: 'An Cabhán',
  CW: 'Ceatharlach',
  D: 'Baile Átha Cliath',
  DL: 'Dún na nGall',
  G: 'Gaillimh',
  KE: 'Cill Dara',
  KK: 'Cill Chainnigh',
  KY: 'Ciarraí',
  L: 'Luimneach',
  LD: 'An Longfort',
  LH: 'Lú',
  LM: 'Liatroim',
  LS: 'Laois',
  MH: 'An Mhí',
  MN: 'Muineachán',
  MO: 'Maigh Eo',
  OY: 'Uíbh Fhailí',
  RN: 'Ros Comáin',
  SO: 'Sligeach',
  T: 'Tiobraid Árann',
  W: 'Port Láirge',
  WH: 'An Iarmhí',
  WW: 'Cill Mhantáin',
  WX: 'Loch Garman',
};

/** Finds the county in a number like 261-D-12345. */
export function getIrishCounty(plateText: string): string | null {
  const code = plateText.match(/^\d{2,3}[- ]?([A-Z]{1,2})[- ]?\d/)?.[1];
  return (code && COUNTIES[code]) || null;
}
