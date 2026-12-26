import { describe, expect, it } from 'vitest';
import { COUNTRY_CODES } from '../../src/lib/plate/types';
import { readArguments } from '../args';
import { createPlate } from '../settings';

const plate = (...argv: string[]) => createPlate(readArguments(argv).settings);

describe('plate settings', () => {
  it.each(COUNTRY_CODES)('has an example for %s', (country) => {
    expect(plate('-c', country)).toMatchObject({ country });
  });

  it('shows only the given text', () => {
    expect(plate('-c', 'D', '--city-code', 'm', '--letters', 'AB', '--numbers', '1234')).toMatchObject({
      code: 'M', letters: 'AB', numbers: '1234', suffix: '', city: '',
    });
  });

  it('understands every kind of option', () => {
    expect(plate('-c', 'D', '--state', 'BY', '--season', '4-10', '--hu-month', '3', '--no-plakette', '--effects', 'dirt,leaf', '--bg-color', '#ffff00', '--font', 'tratex')).toMatchObject({
      region: 'BY', season: { start: 4, end: 10 }, inspectionMonth: 3, showEmblem: false, showInspection: true, effects: ['dirt', 'leaf'], backgroundColor: '#ffff00', font: 'tratex',
    });
    expect(plate('-c', 'DK', '--danish-variant', 'classic', '--danish-plate-type', 'type3')).toMatchObject({ danishClassic: true, danishSize: 'type3' });
  });

  it('adds what belongs to the coat of arms', () => {
    expect(plate('-c', 'SLO', '--text', 'MB 123-AB')).toMatchObject({ region: 'MB' });
    expect(plate('-c', 'F', '--text', 'AB-123-CD', '--state', 'BRE')).toMatchObject({ region: 'BRE', rightBand: '35' });
    expect(plate('-c', 'F', '--state', 'BRE', '--right-band-text', '75')).toMatchObject({ region: 'BRE', rightBand: '75' });
    expect(plate('-c', 'LT', '--text', 'ABC 123', '--hu', '--hu-year', '2013')).toMatchObject({ showEmblem: false, showInspection: true, inspectionYear: 2013 });
    expect(plate('-c', 'GB', '--uk-flag', '--state', '')).toMatchObject({ region: '' });
  });

  it('lets options win over JSON', () => {
    expect(plate('--config', '{"country":"NL","text":"AB-123-C","style":"acrylic"}', '--text', 'XY-999-Z')).toMatchObject({
      country: 'NL', text: 'XY-999-Z', style: 'acrylic',
    });
  });

  it.each([
    [[], 'Country'],
    [['-c', 'XX'], 'Invalid country'],
    [['-c', 'D', '--style', 'shiny'], 'Invalid plate style'],
    [['-c', 'D', '--effects', 'dirt,mud'], 'Invalid effects'],
    [['-c', 'D', '--suffix', 'X'], 'Invalid suffix'],
    [['-c', 'D', '--state', 'XX'], 'Invalid state'],
    [['-c', 'D', '--state', ''], 'Invalid state'],
    [['-c', 'F', '--state', 'BY'], 'Invalid state'],
    [['-c', 'NL', '--state', 'BY'], 'have no state'],
    [['-c', 'D', '--font', 'comic-sans'], 'Invalid font'],
    [['-c', 'D', '--font-color', 'red'], 'Invalid font color'],
    [['-c', 'D', '--hu-month', '13'], 'Invalid inspection month'],
    [['-c', 'D', '--season', 'summer'], 'Invalid season'],
    [['-c', 'D', '--city-code', 'ABCD'], 'At most 3'],
    [['-c', 'D', '--numbers', '12A'], 'At most 4 digits'],
    [['-c', 'NL', '--letters', 'AB'], 'have no letters'],
    [['-c', 'D', '--scale', '99'], '--scale'],
    [['-c', 'D', '--scale', 'big'], '--scale'],
    [['-c', 'D', '--concurrency', '0'], '--concurrency'],
    [['--foobar'], '--help'],
    [['--config', '{'], 'not valid JSON'],
    [['--config', '{"country":"D","colour":"red"}'], 'Unknown setting "colour"'],
  ])('rejects %j', (argv, message) => {
    expect(() => plate(...argv)).toThrow(message);
  });
});
