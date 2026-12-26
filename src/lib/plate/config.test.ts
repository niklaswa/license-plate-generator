import { describe, expect, it } from 'vitest';
import { changeConfig, createConfig } from './config';
import { COUNTRIES, getPlateText, getSpec } from './countries';
import type { CountryCode, PlateConfig } from './types';

const change = (country: CountryCode, ...changes: Partial<PlateConfig>[]) => changes.reduce(changeConfig, createConfig(country));
const kinds = (config: PlateConfig) => COUNTRIES[config.country].rows(config).flat().map(({ kind }) => kind);

describe('settings that belong together', () => {
  it('matches the Slovenian coat of arms and the code', () => {
    expect(change('SLO', { region: 'MB' }).text).toBe('MB 123-AB');
    expect(change('SLO', { region: 'KP-PIRAN' }).text).toBe('KP 123-AB');
    expect(change('SLO', { text: 'CE A1-234' }).region).toBe('CE');
    expect(change('SLO', { text: 'XX 123' }).region).toBe('');
    // Another town of the same area stays selected while typing.
    expect(change('SLO', { region: 'KP-PIRAN' }, { text: 'KP 999-ZZ' }).region).toBe('KP-PIRAN');
  });

  it('matches the French region and the department', () => {
    expect(change('F', { rightBand: '29' }).region).toBe('BRE');
    expect(change('F', { rightBand: '2B' }).region).toBe('COR');
    expect(change('F', { rightBand: '99' }).region).toBe('');
    expect(change('F', { region: 'PAC' }).rightBand).toBe('13');
    expect(change('F', { rightBand: '29' }, { region: 'BRE' }).rightBand).toBe('29');
  });

  it('matches the Italian province and its coat of arms', () => {
    expect(change('I', { rightBand: 'BZ' }).region).toBe('BZ');
    expect(change('I', { region: 'TN' }).rightBand).toBe('TN');
    expect(change('I', { region: 'TN' }, { region: '' }).rightBand).toBe('RM');
    expect(change('I', { rightBand: 'MI' }, { region: '' }).rightBand).toBe('MI');
  });

  it('turns a Finnish plate into one from Åland and back', () => {
    const aland = change('FIN', { region: 'AX' });
    expect(aland.text).toBe('ÅLG 798');
    expect(getSpec(aland)).toMatchObject({ band: 'none', borderColor: aland.textColor });
    expect(changeConfig(aland, { region: '' })).toEqual(createConfig('FIN'));
    expect(change('FIN', { text: 'ÅLA 1', textColor: '#123456' }, { region: 'AX' })).toMatchObject({ text: 'ÅLA 1', textColor: '#123456' });
  });

  it('never shows the Lithuanian coat of arms next to the old stickers', () => {
    const old = change('LT', { showInspection: true });
    expect(old.showEmblem).toBe(false);
    expect(kinds(old)).toEqual(['text', 'yearSticker', 'text']);
    expect(kinds(changeConfig(old, { showEmblem: true }))).toEqual(['emblem', 'text']);
  });
});

it('puts the sticker between letters and digits, with or without a space', () => {
  for (const text of ['AB 12345', 'AB12345']) {
    const config = change('N', { showInspection: true, text });
    expect(kinds(config)).toEqual(['text', 'yearSticker', 'text']);
    expect(getPlateText(config)).toBe('AB 12345');
  }
  expect(kinds(change('N', { showInspection: true, text: 'AB' }))).toEqual(['text']);
});
