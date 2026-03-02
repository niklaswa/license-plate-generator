import { describe, it, expect } from 'vitest';
import { validate } from '../validate';
import type { PlateConfig } from '../../src/types/plate';

/** Helper to create a partial config with country pre-set. */
function config(overrides: Partial<PlateConfig> = {}): Partial<PlateConfig> {
  return { country: 'D', ...overrides };
}

describe('validate', () => {
  // ─── Country ─────────────────────────────────────────────────────────
  describe('country', () => {
    it('requires country', () => {
      const errors = validate({});
      expect(errors).toHaveLength(1);
      expect(errors[0]).toContain('Country');
      expect(errors[0]).toContain('required');
    });

    it('returns early when country is missing (no further errors)', () => {
      const errors = validate({ plateStyle: 'invalid' as never });
      expect(errors).toHaveLength(1);
      expect(errors[0]).toContain('Country');
    });

    it('rejects invalid country codes', () => {
      const errors = validate({ country: 'XX' as never });
      expect(errors).toHaveLength(1);
      expect(errors[0]).toContain('Invalid country');
      expect(errors[0]).toContain('XX');
    });

    it('accepts all valid country codes', () => {
      const countries = ['D', 'A', 'B', 'BG', 'CH', 'HR', 'CY', 'CZ', 'DK', 'EST', 'FIN', 'F', 'GB', 'GR', 'H', 'IRL', 'I', 'LV', 'LT', 'L', 'M', 'NL', 'PL', 'P', 'RO', 'SK', 'SLO', 'E', 'N', 'S', 'FL'];
      for (const country of countries) {
        const errors = validate({ country } as Partial<PlateConfig>);
        expect(errors).toHaveLength(0);
      }
    });
  });

  // ─── Plate style ────────────────────────────────────────────────────
  describe('plateStyle', () => {
    it('accepts all valid plate styles', () => {
      const styles = ['normal', 'acrylic', '3d-black-matte', '3d-black-glossy', '3d-carbon-matte', '3d-carbon-glossy'];
      for (const style of styles) {
        const errors = validate(config({ plateStyle: style as never }));
        expect(errors).toHaveLength(0);
      }
    });

    it('rejects invalid plate style', () => {
      const errors = validate(config({ plateStyle: 'shiny' as never }));
      expect(errors).toHaveLength(1);
      expect(errors[0]).toContain('Invalid plate style');
      expect(errors[0]).toContain('shiny');
    });

    it('allows omitting plateStyle', () => {
      const errors = validate(config());
      expect(errors).toHaveLength(0);
    });
  });

  // ─── Width ──────────────────────────────────────────────────────────
  describe('width', () => {
    it('accepts standard', () => {
      expect(validate(config({ width: 'standard' }))).toHaveLength(0);
    });

    it('accepts compact', () => {
      expect(validate(config({ width: 'compact' }))).toHaveLength(0);
    });

    it('rejects invalid width', () => {
      const errors = validate(config({ width: 'wide' as never }));
      expect(errors).toHaveLength(1);
      expect(errors[0]).toContain('Invalid width');
    });

    it('allows omitting width', () => {
      expect(validate(config())).toHaveLength(0);
    });
  });

  // ─── Suffix ─────────────────────────────────────────────────────────
  describe('suffix', () => {
    it('accepts E (electric)', () => {
      expect(validate(config({ suffix: 'E' }))).toHaveLength(0);
    });

    it('accepts H (historic)', () => {
      expect(validate(config({ suffix: 'H' }))).toHaveLength(0);
    });

    it('accepts empty string', () => {
      expect(validate(config({ suffix: '' }))).toHaveLength(0);
    });

    it('rejects invalid suffix', () => {
      const errors = validate(config({ suffix: 'X' as never }));
      expect(errors).toHaveLength(1);
      expect(errors[0]).toContain('Invalid suffix');
    });
  });

  // ─── Plate type ─────────────────────────────────────────────────────
  describe('plateType', () => {
    it('accepts normal', () => {
      expect(validate(config({ plateType: 'normal' }))).toHaveLength(0);
    });

    it('accepts personalized', () => {
      expect(validate(config({ plateType: 'personalized' }))).toHaveLength(0);
    });

    it('rejects invalid plate type', () => {
      const errors = validate(config({ plateType: 'custom' as never }));
      expect(errors).toHaveLength(1);
      expect(errors[0]).toContain('Invalid plate type');
    });
  });

  // ─── Danish options ─────────────────────────────────────────────────
  describe('Danish options', () => {
    it('accepts classic variant', () => {
      expect(validate(config({ country: 'DK', danishVariant: 'classic' }))).toHaveLength(0);
    });

    it('accepts eu variant', () => {
      expect(validate(config({ country: 'DK', danishVariant: 'eu' }))).toHaveLength(0);
    });

    it('rejects invalid Danish variant', () => {
      const errors = validate(config({ country: 'DK', danishVariant: 'retro' as never }));
      expect(errors).toHaveLength(1);
      expect(errors[0]).toContain('Invalid Danish variant');
    });

    it('accepts type1 plate type', () => {
      expect(validate(config({ country: 'DK', danishPlateType: 'type1' }))).toHaveLength(0);
    });

    it('accepts type3 plate type', () => {
      expect(validate(config({ country: 'DK', danishPlateType: 'type3' }))).toHaveLength(0);
    });

    it('rejects invalid Danish plate type', () => {
      const errors = validate(config({ country: 'DK', danishPlateType: 'type5' as never }));
      expect(errors).toHaveLength(1);
      expect(errors[0]).toContain('Invalid Danish plate type');
    });
  });

  // ─── Colors ─────────────────────────────────────────────────────────
  describe('colors', () => {
    it('accepts valid hex font color', () => {
      expect(validate(config({ fontColor: '#000000' }))).toHaveLength(0);
    });

    it('accepts valid hex background color', () => {
      expect(validate(config({ backgroundColor: '#FFFFFF' }))).toHaveLength(0);
    });

    it('accepts lowercase hex colors', () => {
      expect(validate(config({ fontColor: '#abcdef' }))).toHaveLength(0);
    });

    it('accepts mixed case hex colors', () => {
      expect(validate(config({ fontColor: '#AaBbCc' }))).toHaveLength(0);
    });

    it('rejects font color without #', () => {
      const errors = validate(config({ fontColor: '000000' }));
      expect(errors).toHaveLength(1);
      expect(errors[0]).toContain('Invalid font color');
    });

    it('rejects short hex colors', () => {
      const errors = validate(config({ fontColor: '#FFF' }));
      expect(errors).toHaveLength(1);
      expect(errors[0]).toContain('Invalid font color');
    });

    it('rejects invalid hex characters in font color', () => {
      const errors = validate(config({ fontColor: '#GGGGGG' }));
      expect(errors).toHaveLength(1);
      expect(errors[0]).toContain('Invalid font color');
    });

    it('rejects invalid background color', () => {
      const errors = validate(config({ backgroundColor: 'red' }));
      expect(errors).toHaveLength(1);
      expect(errors[0]).toContain('Invalid background color');
    });

    it('reports both invalid colors at once', () => {
      const errors = validate(config({ fontColor: 'bad', backgroundColor: 'also-bad' }));
      expect(errors).toHaveLength(2);
    });
  });

  // ─── HU month ──────────────────────────────────────────────────────
  describe('huMonth', () => {
    it('accepts valid months 1-12', () => {
      for (let m = 1; m <= 12; m++) {
        expect(validate(config({ huMonth: m }))).toHaveLength(0);
      }
    });

    it('rejects month 0', () => {
      const errors = validate(config({ huMonth: 0 }));
      expect(errors).toHaveLength(1);
      expect(errors[0]).toContain('HU month');
    });

    it('rejects month 13', () => {
      const errors = validate(config({ huMonth: 13 }));
      expect(errors).toHaveLength(1);
      expect(errors[0]).toContain('HU month');
    });

    it('rejects negative month', () => {
      const errors = validate(config({ huMonth: -1 }));
      expect(errors).toHaveLength(1);
      expect(errors[0]).toContain('HU month');
    });
  });

  // ─── Seasonal plate ───────────────────────────────────────────────
  describe('seasonalPlate', () => {
    it('accepts valid seasonal plate', () => {
      expect(validate(config({ seasonalPlate: { startMonth: 3, endMonth: 10 } }))).toHaveLength(0);
    });

    it('rejects invalid start month', () => {
      const errors = validate(config({ seasonalPlate: { startMonth: 0, endMonth: 10 } }));
      expect(errors).toHaveLength(1);
      expect(errors[0]).toContain('seasonal start month');
    });

    it('rejects invalid end month', () => {
      const errors = validate(config({ seasonalPlate: { startMonth: 3, endMonth: 13 } }));
      expect(errors).toHaveLength(1);
      expect(errors[0]).toContain('seasonal end month');
    });

    it('rejects both invalid months', () => {
      const errors = validate(config({ seasonalPlate: { startMonth: 0, endMonth: 13 } }));
      expect(errors).toHaveLength(2);
    });

    it('allows null seasonal plate', () => {
      expect(validate(config({ seasonalPlate: null }))).toHaveLength(0);
    });
  });

  // ─── State/canton validation ──────────────────────────────────────
  describe('state', () => {
    it('accepts valid German states', () => {
      const states = ['BW', 'BY', 'BE', 'BB', 'HB', 'HH', 'HE', 'MV', 'NI', 'NW', 'RP', 'SL', 'SN', 'ST', 'SH', 'TH'];
      for (const state of states) {
        expect(validate(config({ state: state as never }))).toHaveLength(0);
      }
    });

    it('accepts valid Austrian states', () => {
      const states = ['W', 'N', 'O', 'B', 'ST', 'K', 'S', 'T', 'V'];
      for (const state of states) {
        expect(validate(config({ country: 'A', state: state as never }))).toHaveLength(0);
      }
    });

    it('accepts valid Swiss cantons', () => {
      const cantons = ['AG', 'AI', 'AR', 'BE', 'BL', 'BS', 'FR', 'GE', 'GL', 'GR', 'JU', 'LU', 'NE', 'NW', 'OW', 'SG', 'SH', 'SO', 'SZ', 'TG', 'TI', 'UR', 'VD', 'VS', 'ZG', 'ZH'];
      for (const canton of cantons) {
        expect(validate(config({ country: 'CH', state: canton as never }))).toHaveLength(0);
      }
    });

    it('accepts HU for Hungary', () => {
      expect(validate(config({ country: 'H', state: 'HU' as never }))).toHaveLength(0);
    });

    it('rejects invalid German state', () => {
      const errors = validate(config({ state: 'XX' as never }));
      expect(errors).toHaveLength(1);
      expect(errors[0]).toContain('Invalid state');
      expect(errors[0]).toContain('XX');
    });

    it('rejects invalid Austrian state', () => {
      const errors = validate(config({ country: 'A', state: 'ZZ' as never }));
      expect(errors).toHaveLength(1);
      expect(errors[0]).toContain('Invalid state');
    });

    it('rejects invalid Swiss canton', () => {
      const errors = validate(config({ country: 'CH', state: 'XX' as never }));
      expect(errors).toHaveLength(1);
      expect(errors[0]).toContain('Invalid state');
    });

    it('ignores state for countries without state validation', () => {
      expect(validate(config({ country: 'NL', state: 'anything' as never }))).toHaveLength(0);
    });

    it('allows omitting state', () => {
      expect(validate(config())).toHaveLength(0);
    });
  });

  // ─── Multiple errors ────────────────────────────────────────────────
  describe('multiple errors', () => {
    it('collects multiple validation errors', () => {
      const errors = validate(config({
        plateStyle: 'invalid' as never,
        width: 'invalid' as never,
        suffix: 'X' as never,
      }));
      expect(errors).toHaveLength(3);
    });
  });

  // ─── Valid configs ──────────────────────────────────────────────────
  describe('valid configs', () => {
    it('validates a minimal German config', () => {
      expect(validate({ country: 'D' })).toHaveLength(0);
    });

    it('validates a full German config', () => {
      const errors = validate({
        country: 'D',
        cityCode: 'M',
        letters: 'AB',
        numbers: '1234',
        suffix: 'E',
        plateStyle: 'acrylic',
        width: 'standard',
        fontColor: '#000000',
        backgroundColor: '#FFFFFF',
        state: 'BY',
      });
      expect(errors).toHaveLength(0);
    });

    it('validates a Dutch config', () => {
      expect(validate({ country: 'NL', plateText: 'AB-123-C' })).toHaveLength(0);
    });

    it('validates a UK config with all options', () => {
      const errors = validate({
        country: 'GB',
        plateText: 'AB12 CDE',
        showUKFlag: true,
        isEV: true,
      });
      expect(errors).toHaveLength(0);
    });

    it('validates a French config', () => {
      const errors = validate({
        country: 'F',
        plateText: 'AB-123-CD',
        rightBandText: '75',
      });
      expect(errors).toHaveLength(0);
    });

    it('validates a Swiss config', () => {
      const errors = validate({
        country: 'CH',
        plateText: 'ZH 12345',
        state: 'ZH',
      });
      expect(errors).toHaveLength(0);
    });

    it('validates a Danish config with all options', () => {
      const errors = validate({
        country: 'DK',
        plateText: 'AB12345',
        danishVariant: 'eu',
        danishPlateType: 'type1',
      });
      expect(errors).toHaveLength(0);
    });
  });
});
