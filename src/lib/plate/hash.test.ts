import { describe, expect, it } from 'vitest';
import { createConfig } from './config';
import { getPlateText } from './countries';
import { configToHash, parseHash } from './hash';
import { COUNTRY_CODES } from './types';

describe('URL hash', () => {
  it.each(COUNTRY_CODES)('keeps every setting of %s', (country) => {
    const config = createConfig(country);
    expect(parseHash(`#${configToHash(config)}`)).toEqual(config);
  });

  it('keeps settings that differ from the defaults', () => {
    const config = {
      ...createConfig('D'),
      suffix: 'H' as const,
      season: { start: 3, end: 10 },
      showEmblem: false,
      style: '3d-carbon-matte' as const,
      effects: ['dirt' as const, 'leaf' as const],
      font: 'tratex' as const,
      width: 'compact' as const,
      textColor: '#123456',
    };
    expect(parseHash(configToHash(config))).toEqual(config);
  });

  it('opens links from the previous version', () => {
    const config = parseHash('#code=N&letters=IK&numbers=745&suffix=E&state=NW&city=D%C3%BCsseldorf&huYear=2028&huMonth=7&wappen=0');
    expect(config).toMatchObject({
      country: 'D', code: 'N', letters: 'IK', numbers: '745', suffix: 'E',
      region: 'NW', city: 'Düsseldorf', inspectionYear: 2028, showEmblem: false,
      textColor: '#000000', backgroundColor: '#FFFFFF',
    });
  });

  it('does not add anything that an older link did not have', () => {
    expect(parseHash('#code=N&letters=IK&numbers=745').suffix).toBe('');
    expect(parseHash('#country=I&text=AB+123+CD&rightBand=RM').bandYear).toBe('');
  });

  it('falls back to valid values', () => {
    const config = parseHash('#country=XX&style=neon&fontType=comic-sans&huMonth=13&fontColor=red&state=ZZ&numbers=12a45678');
    expect(config).toMatchObject({ country: 'D', style: 'normal', font: 'auto', inspectionMonth: 7, textColor: '#000000', numbers: '1245' });
  });
});

it('gives every country an example text', () => {
  for (const country of COUNTRY_CODES) expect(getPlateText(createConfig(country))).not.toBe('');
});
