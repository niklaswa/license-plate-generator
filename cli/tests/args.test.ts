import { describe, it, expect } from 'vitest';
import { parseArgs, HELP_TEXT } from '../args';

/** Helper: build an argv array as if the CLI was invoked with the given flags. */
function argv(...flags: string[]): string[] {
  return ['node', 'license-plate-gen', ...flags];
}

describe('parseArgs', () => {
  // ─── Help ────────────────────────────────────────────────────────────
  describe('--help', () => {
    it('returns help=true with --help', () => {
      const result = parseArgs(argv('--help'));
      expect(result.help).toBe(true);
    });

    it('returns help=true with -h', () => {
      const result = parseArgs(argv('-h'));
      expect(result.help).toBe(true);
    });

    it('ignores other flags when --help is present', () => {
      const result = parseArgs(argv('--help', '-c', 'D'));
      expect(result.help).toBe(true);
    });
  });

  // ─── Defaults ────────────────────────────────────────────────────────
  describe('defaults', () => {
    it('uses plate.png as default output', () => {
      const result = parseArgs(argv('-c', 'D'));
      expect(result.output).toBe('plate.png');
    });

    it('uses scale 3 as default', () => {
      const result = parseArgs(argv('-c', 'D'));
      expect(result.scale).toBe(3);
    });

    it('uses base64 false as default', () => {
      const result = parseArgs(argv('-c', 'D'));
      expect(result.base64).toBe(false);
    });

    it('uses batch null as default', () => {
      const result = parseArgs(argv('-c', 'D'));
      expect(result.batch).toBeNull();
    });

    it('uses "." as default outdir', () => {
      const result = parseArgs(argv('-c', 'D'));
      expect(result.outdir).toBe('.');
    });

    it('uses 4 as default concurrency', () => {
      const result = parseArgs(argv('-c', 'D'));
      expect(result.concurrency).toBe(4);
    });
  });

  // ─── Country ─────────────────────────────────────────────────────────
  describe('country', () => {
    it('parses --country flag', () => {
      const result = parseArgs(argv('--country', 'D'));
      expect(result.config.country).toBe('D');
    });

    it('parses -c shorthand', () => {
      const result = parseArgs(argv('-c', 'NL'));
      expect(result.config.country).toBe('NL');
    });
  });

  // ─── German plate fields ────────────────────────────────────────────
  describe('German plate fields', () => {
    it('parses --city-code', () => {
      const result = parseArgs(argv('-c', 'D', '--city-code', 'M'));
      expect(result.config.cityCode).toBe('M');
    });

    it('parses --letters', () => {
      const result = parseArgs(argv('-c', 'D', '--letters', 'AB'));
      expect(result.config.letters).toBe('AB');
    });

    it('parses --numbers', () => {
      const result = parseArgs(argv('-c', 'D', '--numbers', '1234'));
      expect(result.config.numbers).toBe('1234');
    });

    it('parses --suffix', () => {
      const result = parseArgs(argv('-c', 'D', '--suffix', 'E'));
      expect(result.config.suffix).toBe('E');
    });

    it('parses --state', () => {
      const result = parseArgs(argv('-c', 'D', '--state', 'BY'));
      expect(result.config.state).toBe('BY');
    });
  });

  // ─── Non-German plate fields ────────────────────────────────────────
  describe('non-German plate fields', () => {
    it('parses --text to plateText', () => {
      const result = parseArgs(argv('-c', 'NL', '--text', 'AB-123-C'));
      expect(result.config.plateText).toBe('AB-123-C');
    });

    it('parses --right-band-text', () => {
      const result = parseArgs(argv('-c', 'F', '--text', 'AB-123-CD', '--right-band-text', '75'));
      expect(result.config.rightBandText).toBe('75');
    });
  });

  // ─── Style & appearance ─────────────────────────────────────────────
  describe('style & appearance', () => {
    it('parses --style', () => {
      const result = parseArgs(argv('-c', 'D', '--style', 'acrylic'));
      expect(result.config.plateStyle).toBe('acrylic');
    });

    it('parses --width', () => {
      const result = parseArgs(argv('-c', 'D', '--width', 'compact'));
      expect(result.config.width).toBe('compact');
    });

    it('parses --font-color', () => {
      const result = parseArgs(argv('-c', 'D', '--font-color', '#FF0000'));
      expect(result.config.fontColor).toBe('#FF0000');
    });

    it('parses --bg-color', () => {
      const result = parseArgs(argv('-c', 'D', '--bg-color', '#FFFF00'));
      expect(result.config.backgroundColor).toBe('#FFFF00');
    });
  });

  // ─── Boolean flags ──────────────────────────────────────────────────
  describe('boolean flags', () => {
    it('parses --uk-flag', () => {
      const result = parseArgs(argv('-c', 'GB', '--uk-flag'));
      expect(result.config.showUKFlag).toBe(true);
    });

    it('parses --ev', () => {
      const result = parseArgs(argv('-c', 'GB', '--ev'));
      expect(result.config.isEV).toBe(true);
    });

    it('parses --no-plakette', () => {
      const result = parseArgs(argv('-c', 'D', '--no-plakette'));
      expect(result.config.showStatePlakette).toBe(false);
    });

    it('parses --no-hu', () => {
      const result = parseArgs(argv('-c', 'D', '--no-hu'));
      expect(result.config.showHUPlakette).toBe(false);
    });

    it('does not set boolean config keys when flags are absent', () => {
      const result = parseArgs(argv('-c', 'D'));
      expect(result.config.showUKFlag).toBeUndefined();
      expect(result.config.isEV).toBeUndefined();
      expect(result.config.showStatePlakette).toBeUndefined();
      expect(result.config.showHUPlakette).toBeUndefined();
    });
  });

  // ─── Danish options ─────────────────────────────────────────────────
  describe('Danish options', () => {
    it('parses --danish-variant', () => {
      const result = parseArgs(argv('-c', 'DK', '--danish-variant', 'eu'));
      expect(result.config.danishVariant).toBe('eu');
    });

    it('parses --danish-plate-type', () => {
      const result = parseArgs(argv('-c', 'DK', '--danish-plate-type', 'type3'));
      expect(result.config.danishPlateType).toBe('type3');
    });
  });

  // ─── Scale ──────────────────────────────────────────────────────────
  describe('scale', () => {
    it('parses --scale', () => {
      const result = parseArgs(argv('-c', 'D', '--scale', '5'));
      expect(result.scale).toBe(5);
    });

    it('parses -s shorthand', () => {
      const result = parseArgs(argv('-c', 'D', '-s', '7'));
      expect(result.scale).toBe(7);
    });

    it('accepts scale 1 (minimum)', () => {
      const result = parseArgs(argv('-c', 'D', '-s', '1'));
      expect(result.scale).toBe(1);
    });

    it('accepts scale 10 (maximum)', () => {
      const result = parseArgs(argv('-c', 'D', '-s', '10'));
      expect(result.scale).toBe(10);
    });

    it('throws for scale 0', () => {
      expect(() => parseArgs(argv('-c', 'D', '-s', '0'))).toThrow('--scale must be a number between 1 and 10');
    });

    it('throws for scale 11', () => {
      expect(() => parseArgs(argv('-c', 'D', '-s', '11'))).toThrow('--scale must be a number between 1 and 10');
    });

    it('throws for negative scale', () => {
      expect(() => parseArgs(argv('-c', 'D', '-s', '-1'))).toThrow();
    });

    it('throws for non-numeric scale', () => {
      expect(() => parseArgs(argv('-c', 'D', '-s', 'abc'))).toThrow('--scale must be a number between 1 and 10');
    });
  });

  // ─── Output ─────────────────────────────────────────────────────────
  describe('output', () => {
    it('parses --output', () => {
      const result = parseArgs(argv('-c', 'D', '--output', 'my-plate.png'));
      expect(result.output).toBe('my-plate.png');
    });

    it('parses -o shorthand', () => {
      const result = parseArgs(argv('-c', 'D', '-o', 'test.png'));
      expect(result.output).toBe('test.png');
    });

    it('parses --base64 flag', () => {
      const result = parseArgs(argv('-c', 'D', '--base64'));
      expect(result.base64).toBe(true);
    });
  });

  // ─── Batch mode ─────────────────────────────────────────────────────
  describe('batch mode', () => {
    it('parses --batch flag', () => {
      const result = parseArgs(argv('--batch', 'plates.json'));
      expect(result.batch).toBe('plates.json');
    });

    it('parses --outdir flag', () => {
      const result = parseArgs(argv('--batch', 'plates.json', '--outdir', './output'));
      expect(result.outdir).toBe('./output');
    });

    it('parses --concurrency flag', () => {
      const result = parseArgs(argv('--batch', 'plates.json', '--concurrency', '8'));
      expect(result.concurrency).toBe(8);
    });

    it('rejects non-integer concurrency', () => {
      expect(() => parseArgs(argv('--batch', 'plates.json', '--concurrency', '2.5'))).toThrow('--concurrency');
    });

    it('rejects zero concurrency', () => {
      expect(() => parseArgs(argv('--batch', 'plates.json', '--concurrency', '0'))).toThrow('--concurrency');
    });

    it('rejects negative concurrency', () => {
      expect(() => parseArgs(argv('--batch', 'plates.json', '--concurrency', '-1'))).toThrow('--concurrency');
    });
  });

  // ─── --config JSON ──────────────────────────────────────────────────
  describe('--config JSON', () => {
    it('parses inline JSON config', () => {
      const json = JSON.stringify({ country: 'D', cityCode: 'M', letters: 'AB', numbers: '1234' });
      const result = parseArgs(argv('--config', json));
      expect(result.config.country).toBe('D');
      expect(result.config.cityCode).toBe('M');
      expect(result.config.letters).toBe('AB');
      expect(result.config.numbers).toBe('1234');
    });

    it('throws on invalid JSON', () => {
      expect(() => parseArgs(argv('--config', '{invalid}'))).toThrow('not valid JSON');
    });

    it('merges --config with CLI flags (config wins for overlap)', () => {
      const json = JSON.stringify({ cityCode: 'B' });
      const result = parseArgs(argv('-c', 'D', '--city-code', 'M', '--config', json));
      // --config is spread after CLI flags, so it should override
      expect(result.config.cityCode).toBe('B');
    });
  });

  // ─── --config-file ──────────────────────────────────────────────────
  describe('--config-file', () => {
    it('throws on non-existent file', () => {
      expect(() => parseArgs(argv('--config-file', '/nonexistent/file.json'))).toThrow();
    });
  });

  // ─── Unknown flags ──────────────────────────────────────────────────
  describe('unknown flags', () => {
    it('throws on unknown flags', () => {
      expect(() => parseArgs(argv('--unknown-flag', 'value'))).toThrow();
    });

    it('error message suggests --help', () => {
      expect(() => parseArgs(argv('--nonexistent'))).toThrow('--help');
    });
  });

  // ─── HELP_TEXT ──────────────────────────────────────────────────────
  describe('HELP_TEXT', () => {
    it('is a non-empty string', () => {
      expect(typeof HELP_TEXT).toBe('string');
      expect(HELP_TEXT.length).toBeGreaterThan(100);
    });

    it('documents key flags', () => {
      expect(HELP_TEXT).toContain('--country');
      expect(HELP_TEXT).toContain('--batch');
      expect(HELP_TEXT).toContain('--output');
      expect(HELP_TEXT).toContain('--scale');
      expect(HELP_TEXT).toContain('--base64');
      expect(HELP_TEXT).toContain('--config');
    });
  });
});
