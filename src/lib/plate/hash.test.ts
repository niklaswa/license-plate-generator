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

  it('does not add coats of arms or stickers to older links', () => {
    expect(parseHash('#country=F&text=AB-123-CD&rightBand=75').region).toBe('');
    expect(parseHash('#country=SLO&text=LJ+123-AB').region).toBe('');
    expect(parseHash('#country=LT&text=ABC+123')).toMatchObject({ showEmblem: false, showInspection: false });
    expect(parseHash('#country=S&text=ABC123').showInspection).toBe(false);
    // One setting used to control both Czech stickers.
    expect(parseHash('#country=CZ&text=1A2+3456')).toMatchObject({ showEmblem: true, showInspection: true });
    expect(parseHash('#country=CZ&text=1A2+3456&wappen=0')).toMatchObject({ showEmblem: false, showInspection: false });
  });

  it.each([
    ['CZ', { showEmblem: false }], ['CZ', { showInspection: false }], ['CZ', { inspectionYear: 2030, inspectionMonth: 1 }],
    ['EST', { showInspection: true, inspectionYear: 2004 }], ['S', { showInspection: true, inspectionMonth: 12 }],
    ['LT', { showInspection: true, showEmblem: false }], ['LT', { showEmblem: false }],
    ['GB', { ukFlag: true, region: 'SCO' }], ['F', { region: '' }], ['SLO', { region: 'KP-PIRAN', text: 'KP 123-AB' }],
  ] as const)('keeps the signs of %s: %j', (country, changes) => {
    const config = { ...createConfig(country), ...changes };
    expect(parseHash(configToHash(config))).toEqual(config);
  });

  it('falls back to valid values', () => {
    const config = parseHash('#country=XX&style=neon&fontType=comic-sans&huMonth=13&fontColor=red&state=ZZ&numbers=12a45678');
    expect(config).toMatchObject({ country: 'D', style: 'normal', font: 'auto', inspectionMonth: 7, textColor: '#000000', numbers: '1245' });
  });
});

it('gives every country an example text', () => {
  for (const country of COUNTRY_CODES) expect(getPlateText(createConfig(country))).not.toBe('');
});
