import { expect, it } from 'vitest';
import { COUNTRIES, getPlateFont, getPlateText, sanitizeText } from './countries';
import { createConfig } from './config';
import { getIrishCounty } from './irishCounties';

const field = (country: 'D' | 'DK', index: number) => COUNTRIES[country].fields(createConfig(country))[index];

it('cleans up what is typed', () => {
  expect(sanitizeText(field('D', 0), 'müx1')).toBe('MÜX');
  expect(sanitizeText(field('D', 2), '1a2b3c4d5')).toBe('1234');
  expect(sanitizeText(field('DK', 0), 'aq-12 345')).toBe('A12345');
});

it('groups six Swiss digits, but not five', () => {
  expect(getPlateText({ ...createConfig('CH'), numbers: '123456' })).toContain('123\u200A456');
  expect(getPlateText({ ...createConfig('CH'), numbers: '12345' })).toContain('12345');
});

it('finds the Irish county', () => {
  expect(getIrishCounty('261-D-12345')).toBe('Baile Átha Cliath');
  expect(getIrishCounty('261-WX-1')).toBe('Loch Garman');
  expect(getIrishCounty('HELLO')).toBeNull();
});

it("uses the country's font unless another one is chosen", () => {
  expect(getPlateFont(createConfig('S'))).toBe('Tratex');
  expect(getPlateFont({ ...createConfig('S'), font: 'din-1451' })).toBe('Alte DIN 1451');
});
