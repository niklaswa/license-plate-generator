import { expect, it } from 'vitest';
import { createConfig } from '../plate/config';
import { getFileName } from './exportPlate';

it('uses file names that Tesla accepts', () => {
  expect(getFileName(createConfig('D'))).toBe('PlateNIK745E.png');
  expect(getFileName({ ...createConfig('D'), code: 'MÜ' })).toBe('PlateMUIK745E.png');
  expect(getFileName({ ...createConfig('F'), text: 'A-'.repeat(40) })).toMatch(/^[a-zA-Z0-9]{1,31}\.png$/);
});
