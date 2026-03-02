import { Country, PlateConfig } from '@/types/plate';

const CURRENT_YEAR = new Date().getFullYear();

export function getCountryDefaults(country: Country): { fontColor: string; backgroundColor: string; rightBandText: string } {
  switch (country) {
    // Black plates
    case 'FL': // Liechtenstein - black with white text
      return { fontColor: '#FFFFFF', backgroundColor: '#000000', rightBandText: '' };

    // Yellow plates
    case 'NL': // Netherlands - yellow
      return { fontColor: '#000000', backgroundColor: '#F7D117', rightBandText: '' };
    case 'L': // Luxembourg - yellow
      return { fontColor: '#000000', backgroundColor: '#FCD116', rightBandText: '' };
    case 'CY': // Cyprus - yellow
      return { fontColor: '#000000', backgroundColor: '#F4C430', rightBandText: '' };
    case 'GB': // United Kingdom - yellow (rear plate)
      return { fontColor: '#000000', backgroundColor: '#F7D117', rightBandText: '' };

    // Red text plates
    case 'B': // Belgium - white with red text
      return { fontColor: '#C8102E', backgroundColor: '#FFFFFF', rightBandText: '' };

    // Countries with right band
    case 'F': // France - right band with region code
      return { fontColor: '#000000', backgroundColor: '#FFFFFF', rightBandText: '75' };
    case 'I': // Italy - right band with region code
      return { fontColor: '#000000', backgroundColor: '#FFFFFF', rightBandText: 'RM' };

    // White plates with black text (default for most EU countries)
    case 'D':   // Germany
    case 'A':   // Austria (+ red stripes handled in LicensePlate)
    case 'E':   // Spain
    case 'N':   // Norway
    case 'PL':  // Poland
    case 'CZ':  // Czech Republic
    case 'SK':  // Slovakia
    case 'H':   // Hungary
    case 'RO':  // Romania
    case 'BG':  // Bulgaria
    case 'HR':  // Croatia (+ red blue stripes handled in LicensePlate)
    case 'SLO': // Slovenia
    case 'GR':  // Greece
    case 'DK':  // Denmark
    case 'S':   // Sweden
    case 'FIN': // Finland
    case 'EST': // Estonia
    case 'LV':  // Latvia
    case 'LT':  // Lithuania
    case 'IRL': // Ireland
    case 'M':   // Malta
    case 'CH':  // Switzerland
    case 'P':   // Portugal
    default:
      return { fontColor: '#000000', backgroundColor: '#FFFFFF', rightBandText: '' };
  }
}

export const DEFAULT_CONFIG: PlateConfig = {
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
};

export function buildFullConfig(partial: Partial<PlateConfig>): PlateConfig {
  const country = partial.country ?? DEFAULT_CONFIG.country;
  const countryDefaults = getCountryDefaults(country);

  return {
    ...DEFAULT_CONFIG,
    ...countryDefaults,
    ...partial,
  };
}
