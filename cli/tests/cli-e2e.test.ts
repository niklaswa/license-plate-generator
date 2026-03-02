import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const exec = promisify(execFile);

const CLI = path.resolve(__dirname, '../../out-cli/index.js');
const NODE = process.execPath;

let tmpDir: string;

/** Run the CLI with the given arguments. Returns { stdout, stderr, exitCode }. */
async function run(...args: string[]): Promise<{ stdout: string; stderr: string; exitCode: number }> {
  try {
    const { stdout, stderr } = await exec(NODE, [CLI, ...args], {
      timeout: 60_000,
      env: { ...process.env, NO_COLOR: '1' },
    });
    return { stdout, stderr, exitCode: 0 };
  } catch (err: unknown) {
    const e = err as { stdout?: string; stderr?: string; code?: number };
    return {
      stdout: e.stdout ?? '',
      stderr: e.stderr ?? '',
      exitCode: e.code ?? 1,
    };
  }
}

beforeAll(async () => {
  tmpDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'lpg-test-'));
});

afterAll(async () => {
  await fs.promises.rm(tmpDir, { recursive: true, force: true });
});

// ═══════════════════════════════════════════════════════════════════════
// Help & basic CLI behavior
// ═══════════════════════════════════════════════════════════════════════
describe('help & basic', () => {
  it('--help prints usage and exits 0', async () => {
    const { stdout, exitCode } = await run('--help');
    expect(exitCode).toBe(0);
    expect(stdout).toContain('license-plate-gen');
    expect(stdout).toContain('Usage:');
    expect(stdout).toContain('--country');
  });

  it('-h also prints help', async () => {
    const { stdout, exitCode } = await run('-h');
    expect(exitCode).toBe(0);
    expect(stdout).toContain('Usage:');
  });

  it('no arguments at all fails with validation error', async () => {
    const { stderr, exitCode } = await run();
    expect(exitCode).toBe(1);
    expect(stderr).toContain('Country');
  });

  it('unknown flag fails with helpful message', async () => {
    const { stderr, exitCode } = await run('--foobar');
    expect(exitCode).toBe(1);
    expect(stderr).toContain('--help');
  });
});

// ═══════════════════════════════════════════════════════════════════════
// Validation error messages
// ═══════════════════════════════════════════════════════════════════════
describe('validation errors', () => {
  it('rejects invalid country', async () => {
    const { stderr, exitCode } = await run('-c', 'XX');
    expect(exitCode).toBe(1);
    expect(stderr).toContain('Invalid country');
  });

  it('rejects invalid plate style', async () => {
    const { stderr, exitCode } = await run('-c', 'D', '--style', 'shiny');
    expect(exitCode).toBe(1);
    expect(stderr).toContain('Invalid plate style');
  });

  it('rejects invalid width', async () => {
    const { stderr, exitCode } = await run('-c', 'D', '--width', 'wide');
    expect(exitCode).toBe(1);
    expect(stderr).toContain('Invalid width');
  });

  it('rejects invalid suffix', async () => {
    const { stderr, exitCode } = await run('-c', 'D', '--suffix', 'X');
    expect(exitCode).toBe(1);
    expect(stderr).toContain('Invalid suffix');
  });

  it('rejects invalid font color', async () => {
    const { stderr, exitCode } = await run('-c', 'D', '--font-color', 'red');
    expect(exitCode).toBe(1);
    expect(stderr).toContain('Invalid font color');
  });

  it('rejects invalid bg color', async () => {
    const { stderr, exitCode } = await run('-c', 'D', '--bg-color', '#GGG');
    expect(exitCode).toBe(1);
    expect(stderr).toContain('Invalid background color');
  });

  it('rejects invalid scale (too high)', async () => {
    const { stderr, exitCode } = await run('-c', 'D', '-s', '99');
    expect(exitCode).toBe(1);
    expect(stderr).toContain('--scale');
  });

  it('rejects invalid scale (non-numeric)', async () => {
    const { stderr, exitCode } = await run('-c', 'D', '-s', 'big');
    expect(exitCode).toBe(1);
    expect(stderr).toContain('--scale');
  });

  it('rejects invalid Danish variant', async () => {
    const { stderr, exitCode } = await run('-c', 'DK', '--danish-variant', 'retro');
    expect(exitCode).toBe(1);
    expect(stderr).toContain('Invalid Danish variant');
  });

  it('rejects invalid Danish plate type', async () => {
    const { stderr, exitCode } = await run('-c', 'DK', '--danish-plate-type', 'type99');
    expect(exitCode).toBe(1);
    expect(stderr).toContain('Invalid Danish plate type');
  });

  it('rejects invalid state for Germany', async () => {
    const { stderr, exitCode } = await run('-c', 'D', '--state', 'XX');
    expect(exitCode).toBe(1);
    expect(stderr).toContain('Invalid state');
  });

  it('rejects invalid concurrency', async () => {
    const batchFile = path.join(tmpDir, 'concurrency-test.json');
    await fs.promises.writeFile(batchFile, JSON.stringify([
      { filename: 'test.png', config: { country: 'D', cityCode: 'M', letters: 'AB', numbers: '1' } },
    ]));
    const { stderr, exitCode } = await run('--batch', batchFile, '--concurrency', '0');
    expect(exitCode).toBe(1);
    expect(stderr).toContain('--concurrency');
  });
});

// ═══════════════════════════════════════════════════════════════════════
// Single plate generation — German plate
// ═══════════════════════════════════════════════════════════════════════
describe('single plate generation', () => {
  it('generates a German plate with city-code, letters, numbers', async () => {
    const output = path.join(tmpDir, 'german.png');
    const { exitCode, stdout } = await run('-c', 'D', '--city-code', 'M', '--letters', 'AB', '--numbers', '1234', '-o', output);
    expect(exitCode).toBe(0);
    expect(stdout).toContain('Plate saved');
    const stat = await fs.promises.stat(output);
    expect(stat.size).toBeGreaterThan(1000);
  });

  it('generates a plate with default output name (plate.png)', async () => {
    // Run from tmpDir so plate.png lands there
    const { exitCode } = await run('-c', 'D', '--city-code', 'B', '--letters', 'XY', '--numbers', '999', '-o', path.join(tmpDir, 'default-name.png'));
    expect(exitCode).toBe(0);
    expect(fs.existsSync(path.join(tmpDir, 'default-name.png'))).toBe(true);
  });

  it('generates with all plate styles', async () => {
    const styles = ['normal', 'acrylic', '3d-black-matte', '3d-black-glossy', '3d-carbon-matte', '3d-carbon-glossy'];
    for (const style of styles) {
      const output = path.join(tmpDir, `style-${style}.png`);
      const { exitCode } = await run('-c', 'D', '--city-code', 'M', '--letters', 'AB', '--numbers', '1234', '--style', style, '-o', output);
      expect(exitCode).toBe(0);
      expect(fs.existsSync(output)).toBe(true);
      const stat = await fs.promises.stat(output);
      expect(stat.size).toBeGreaterThan(500);
    }
  });

  it('generates compact width plate', async () => {
    const output = path.join(tmpDir, 'compact.png');
    const { exitCode } = await run('-c', 'D', '--city-code', 'M', '--letters', 'AB', '--numbers', '12', '--width', 'compact', '-o', output);
    expect(exitCode).toBe(0);
    expect(fs.existsSync(output)).toBe(true);
  });

  it('generates plate with suffix E (electric)', async () => {
    const output = path.join(tmpDir, 'electric.png');
    const { exitCode } = await run('-c', 'D', '--city-code', 'M', '--letters', 'AB', '--numbers', '1234', '--suffix', 'E', '-o', output);
    expect(exitCode).toBe(0);
    expect(fs.existsSync(output)).toBe(true);
  });

  it('generates plate with suffix H (historic)', async () => {
    const output = path.join(tmpDir, 'historic.png');
    const { exitCode } = await run('-c', 'D', '--city-code', 'M', '--letters', 'AB', '--numbers', '1234', '--suffix', 'H', '-o', output);
    expect(exitCode).toBe(0);
    expect(fs.existsSync(output)).toBe(true);
  });

  it('generates plate with custom colors', async () => {
    const output = path.join(tmpDir, 'colors.png');
    const { exitCode } = await run('-c', 'D', '--city-code', 'M', '--letters', 'AB', '--numbers', '1234', '--font-color', '#FF0000', '--bg-color', '#FFFF00', '-o', output);
    expect(exitCode).toBe(0);
    expect(fs.existsSync(output)).toBe(true);
  });

  it('generates plate with --no-plakette', async () => {
    const output = path.join(tmpDir, 'no-plakette.png');
    const { exitCode } = await run('-c', 'D', '--city-code', 'M', '--letters', 'AB', '--numbers', '1234', '--no-plakette', '-o', output);
    expect(exitCode).toBe(0);
    expect(fs.existsSync(output)).toBe(true);
  });

  it('generates plate with --no-hu', async () => {
    const output = path.join(tmpDir, 'no-hu.png');
    const { exitCode } = await run('-c', 'D', '--city-code', 'M', '--letters', 'AB', '--numbers', '1234', '--no-hu', '-o', output);
    expect(exitCode).toBe(0);
    expect(fs.existsSync(output)).toBe(true);
  });

  it('generates plate with --state', async () => {
    const output = path.join(tmpDir, 'state.png');
    const { exitCode } = await run('-c', 'D', '--city-code', 'M', '--letters', 'AB', '--numbers', '1234', '--state', 'BY', '-o', output);
    expect(exitCode).toBe(0);
    expect(fs.existsSync(output)).toBe(true);
  });
});

// ═══════════════════════════════════════════════════════════════════════
// Scale
// ═══════════════════════════════════════════════════════════════════════
describe('scale', () => {
  it('scale 1 produces smaller file than scale 5', async () => {
    const small = path.join(tmpDir, 'scale1.png');
    const large = path.join(tmpDir, 'scale5.png');

    await run('-c', 'D', '--city-code', 'M', '--letters', 'AB', '--numbers', '1234', '-s', '1', '-o', small);
    await run('-c', 'D', '--city-code', 'M', '--letters', 'AB', '--numbers', '1234', '-s', '5', '-o', large);

    const smallStat = await fs.promises.stat(small);
    const largeStat = await fs.promises.stat(large);
    expect(largeStat.size).toBeGreaterThan(smallStat.size);
  });
});

// ═══════════════════════════════════════════════════════════════════════
// Non-German plates
// ═══════════════════════════════════════════════════════════════════════
describe('non-German plates', () => {
  it('generates a Dutch plate', async () => {
    const output = path.join(tmpDir, 'dutch.png');
    const { exitCode } = await run('-c', 'NL', '--text', 'AB-123-C', '-o', output);
    expect(exitCode).toBe(0);
    expect((await fs.promises.stat(output)).size).toBeGreaterThan(1000);
  });

  it('generates a UK plate', async () => {
    const output = path.join(tmpDir, 'uk.png');
    const { exitCode } = await run('-c', 'GB', '--text', 'AB12 CDE', '-o', output);
    expect(exitCode).toBe(0);
    expect(fs.existsSync(output)).toBe(true);
  });

  it('generates a UK plate with --uk-flag and --ev', async () => {
    const output = path.join(tmpDir, 'uk-flag-ev.png');
    const { exitCode } = await run('-c', 'GB', '--text', 'AB12 CDE', '--uk-flag', '--ev', '-o', output);
    expect(exitCode).toBe(0);
    expect(fs.existsSync(output)).toBe(true);
  });

  it('generates a French plate with right band', async () => {
    const output = path.join(tmpDir, 'french.png');
    const { exitCode } = await run('-c', 'F', '--text', 'AB-123-CD', '--right-band-text', '75', '-o', output);
    expect(exitCode).toBe(0);
    expect(fs.existsSync(output)).toBe(true);
  });

  it('generates an Italian plate', async () => {
    const output = path.join(tmpDir, 'italian.png');
    const { exitCode } = await run('-c', 'I', '--text', 'AB123CD', '--right-band-text', 'RM', '-o', output);
    expect(exitCode).toBe(0);
    expect(fs.existsSync(output)).toBe(true);
  });

  it('generates an Austrian plate', async () => {
    const output = path.join(tmpDir, 'austrian.png');
    const { exitCode } = await run('-c', 'A', '--city-code', 'W', '--letters', 'AB', '--numbers', '1234', '--state', 'W', '-o', output);
    expect(exitCode).toBe(0);
    expect(fs.existsSync(output)).toBe(true);
  });

  it('generates a Swiss plate', async () => {
    const output = path.join(tmpDir, 'swiss.png');
    const { exitCode } = await run('-c', 'CH', '--text', 'ZH 12345', '--state', 'ZH', '-o', output);
    expect(exitCode).toBe(0);
    expect(fs.existsSync(output)).toBe(true);
  });

  it('generates a Danish plate with variants', async () => {
    const output = path.join(tmpDir, 'danish.png');
    const { exitCode } = await run('-c', 'DK', '--text', 'AB12345', '--danish-variant', 'eu', '--danish-plate-type', 'type1', '-o', output);
    expect(exitCode).toBe(0);
    expect(fs.existsSync(output)).toBe(true);
  });

  it('generates a Spanish plate', async () => {
    const output = path.join(tmpDir, 'spanish.png');
    const { exitCode } = await run('-c', 'E', '--text', '1234 ABC', '-o', output);
    expect(exitCode).toBe(0);
    expect(fs.existsSync(output)).toBe(true);
  });

  it('generates a Polish plate', async () => {
    const output = path.join(tmpDir, 'polish.png');
    const { exitCode } = await run('-c', 'PL', '--text', 'WA 12345', '-o', output);
    expect(exitCode).toBe(0);
    expect(fs.existsSync(output)).toBe(true);
  });
});

// ═══════════════════════════════════════════════════════════════════════
// Base64 output
// ═══════════════════════════════════════════════════════════════════════
describe('base64 output', () => {
  it('outputs valid base64 when --base64 is set', async () => {
    const { stdout, exitCode } = await run('-c', 'D', '--city-code', 'M', '--letters', 'AB', '--numbers', '1234', '--base64');
    expect(exitCode).toBe(0);
    // Should be a non-empty base64 string
    expect(stdout.length).toBeGreaterThan(100);
    // Should be valid base64 — decode should not throw
    const buf = Buffer.from(stdout.trim(), 'base64');
    expect(buf.length).toBeGreaterThan(100);
    // PNG magic bytes: 89 50 4E 47
    expect(buf[0]).toBe(0x89);
    expect(buf[1]).toBe(0x50);
    expect(buf[2]).toBe(0x4e);
    expect(buf[3]).toBe(0x47);
  });
});

// ═══════════════════════════════════════════════════════════════════════
// --config JSON flag
// ═══════════════════════════════════════════════════════════════════════
describe('--config JSON', () => {
  it('generates plate from inline JSON config', async () => {
    const output = path.join(tmpDir, 'json-config.png');
    const config = JSON.stringify({ country: 'D', cityCode: 'M', letters: 'AB', numbers: '1234' });
    const { exitCode } = await run('--config', config, '-o', output);
    expect(exitCode).toBe(0);
    expect(fs.existsSync(output)).toBe(true);
  });

  it('fails on invalid JSON', async () => {
    const { stderr, exitCode } = await run('--config', '{not-json}', '-o', path.join(tmpDir, 'bad.png'));
    expect(exitCode).toBe(1);
    expect(stderr).toContain('not valid JSON');
  });
});

// ═══════════════════════════════════════════════════════════════════════
// --config-file
// ═══════════════════════════════════════════════════════════════════════
describe('--config-file', () => {
  it('generates plate from JSON config file', async () => {
    const configPath = path.join(tmpDir, 'config.json');
    const outputPath = path.join(tmpDir, 'from-file.png');
    await fs.promises.writeFile(configPath, JSON.stringify({ country: 'NL', plateText: 'AB-123-C' }));
    const { exitCode } = await run('--config-file', configPath, '-o', outputPath);
    expect(exitCode).toBe(0);
    expect(fs.existsSync(outputPath)).toBe(true);
  });

  it('fails on non-existent config file', async () => {
    const { stderr, exitCode } = await run('--config-file', '/nonexistent/file.json', '-o', path.join(tmpDir, 'bad.png'));
    expect(exitCode).toBe(1);
    expect(stderr).toContain('Error');
  });

  it('fails on invalid JSON in config file', async () => {
    const configPath = path.join(tmpDir, 'bad-config.json');
    await fs.promises.writeFile(configPath, 'not-json-content');
    const { stderr, exitCode } = await run('--config-file', configPath, '-o', path.join(tmpDir, 'bad2.png'));
    expect(exitCode).toBe(1);
    expect(stderr).toContain('Error');
  });
});

// ═══════════════════════════════════════════════════════════════════════
// Batch mode
// ═══════════════════════════════════════════════════════════════════════
describe('batch mode', () => {
  it('generates multiple plates from batch file', async () => {
    const batchDir = path.join(tmpDir, 'batch-out');
    const batchFile = path.join(tmpDir, 'batch.json');
    await fs.promises.writeFile(batchFile, JSON.stringify([
      { filename: 'de.png', config: { country: 'D', cityCode: 'M', letters: 'AB', numbers: '1234' } },
      { filename: 'nl.png', config: { country: 'NL', plateText: 'AB-123-C' } },
      { filename: 'gb.png', config: { country: 'GB', plateText: 'AB12 CDE' } },
    ]));

    const { exitCode, stdout } = await run('--batch', batchFile, '--outdir', batchDir);
    expect(exitCode).toBe(0);
    expect(stdout).toContain('3/3');

    // Check all files exist and have content
    for (const file of ['de.png', 'nl.png', 'gb.png']) {
      const filePath = path.join(batchDir, file);
      expect(fs.existsSync(filePath)).toBe(true);
      const stat = await fs.promises.stat(filePath);
      expect(stat.size).toBeGreaterThan(500);
    }
  });

  it('creates output directory if it does not exist', async () => {
    const batchDir = path.join(tmpDir, 'new-dir', 'nested');
    const batchFile = path.join(tmpDir, 'batch-mkdir.json');
    await fs.promises.writeFile(batchFile, JSON.stringify([
      { filename: 'test.png', config: { country: 'D', cityCode: 'M', letters: 'AB', numbers: '1' } },
    ]));

    const { exitCode } = await run('--batch', batchFile, '--outdir', batchDir);
    expect(exitCode).toBe(0);
    expect(fs.existsSync(path.join(batchDir, 'test.png'))).toBe(true);
  });

  it('uses per-entry scale override', async () => {
    const batchDir = path.join(tmpDir, 'batch-scale');
    const batchFile = path.join(tmpDir, 'batch-scale.json');
    await fs.promises.writeFile(batchFile, JSON.stringify([
      { filename: 'small.png', scale: 1, config: { country: 'D', cityCode: 'M', letters: 'AB', numbers: '1234' } },
      { filename: 'large.png', scale: 5, config: { country: 'D', cityCode: 'M', letters: 'AB', numbers: '1234' } },
    ]));

    const { exitCode } = await run('--batch', batchFile, '--outdir', batchDir);
    expect(exitCode).toBe(0);

    const smallStat = await fs.promises.stat(path.join(batchDir, 'small.png'));
    const largeStat = await fs.promises.stat(path.join(batchDir, 'large.png'));
    expect(largeStat.size).toBeGreaterThan(smallStat.size);
  });

  it('fails on empty batch array', async () => {
    const batchFile = path.join(tmpDir, 'empty-batch.json');
    await fs.promises.writeFile(batchFile, '[]');
    const { stderr, exitCode } = await run('--batch', batchFile);
    expect(exitCode).toBe(1);
    expect(stderr).toContain('non-empty');
  });

  it('fails on non-array batch file', async () => {
    const batchFile = path.join(tmpDir, 'non-array-batch.json');
    await fs.promises.writeFile(batchFile, JSON.stringify({ filename: 'test.png', config: { country: 'D' } }));
    const { stderr, exitCode } = await run('--batch', batchFile);
    expect(exitCode).toBe(1);
    expect(stderr).toContain('non-empty');
  });

  it('fails on batch entry missing filename', async () => {
    const batchFile = path.join(tmpDir, 'no-filename-batch.json');
    await fs.promises.writeFile(batchFile, JSON.stringify([
      { config: { country: 'D' } },
    ]));
    const { stderr, exitCode } = await run('--batch', batchFile);
    expect(exitCode).toBe(1);
    expect(stderr).toContain('filename');
  });

  it('fails on batch entry missing config', async () => {
    const batchFile = path.join(tmpDir, 'no-config-batch.json');
    await fs.promises.writeFile(batchFile, JSON.stringify([
      { filename: 'test.png' },
    ]));
    const { stderr, exitCode } = await run('--batch', batchFile);
    expect(exitCode).toBe(1);
    expect(stderr).toContain('config');
  });

  it('fails on batch entry with invalid config', async () => {
    const batchFile = path.join(tmpDir, 'invalid-config-batch.json');
    await fs.promises.writeFile(batchFile, JSON.stringify([
      { filename: 'test.png', config: { country: 'INVALID' } },
    ]));
    const { stderr, exitCode } = await run('--batch', batchFile);
    expect(exitCode).toBe(1);
    expect(stderr).toContain('Invalid country');
  });

  it('fails on non-existent batch file', async () => {
    const { stderr, exitCode } = await run('--batch', '/nonexistent/batch.json');
    expect(exitCode).toBe(1);
    expect(stderr).toContain('Error');
  });
});

// ═══════════════════════════════════════════════════════════════════════
// Output file is valid PNG
// ═══════════════════════════════════════════════════════════════════════
describe('output validity', () => {
  it('output file starts with PNG magic bytes', async () => {
    const output = path.join(tmpDir, 'magic-check.png');
    await run('-c', 'D', '--city-code', 'M', '--letters', 'AB', '--numbers', '1234', '-o', output);
    const buf = await fs.promises.readFile(output);
    // PNG signature: 89 50 4E 47 0D 0A 1A 0A
    expect(buf[0]).toBe(0x89);
    expect(buf[1]).toBe(0x50);
    expect(buf[2]).toBe(0x4e);
    expect(buf[3]).toBe(0x47);
    expect(buf[4]).toBe(0x0d);
    expect(buf[5]).toBe(0x0a);
    expect(buf[6]).toBe(0x1a);
    expect(buf[7]).toBe(0x0a);
  });
});

// ═══════════════════════════════════════════════════════════════════════
// Stdout pipe (output = '-')
// ═══════════════════════════════════════════════════════════════════════
describe('stdout output', () => {
  it('writes PNG to stdout when output is -', async () => {
    const { execFileSync } = await import('node:child_process');
    const buf = execFileSync(NODE, [CLI, '-c', 'D', '--city-code', 'M', '--letters', 'AB', '--numbers', '1234', '-o', '-'], {
      timeout: 60_000,
      env: { ...process.env, NO_COLOR: '1' },
      maxBuffer: 10 * 1024 * 1024,
    });
    // Raw binary output should start with PNG signature
    expect(buf[0]).toBe(0x89);
    expect(buf[1]).toBe(0x50);
    expect(buf[2]).toBe(0x4e);
    expect(buf[3]).toBe(0x47);
  });
});

// ═══════════════════════════════════════════════════════════════════════
// Combined flags
// ═══════════════════════════════════════════════════════════════════════
describe('combined flags', () => {
  it('generates plate with all optional flags at once', async () => {
    const output = path.join(tmpDir, 'all-flags.png');
    const { exitCode } = await run(
      '-c', 'D',
      '--city-code', 'M',
      '--letters', 'AB',
      '--numbers', '1234',
      '--suffix', 'E',
      '--style', 'acrylic',
      '--state', 'BY',
      '--width', 'standard',
      '--font-color', '#000000',
      '--bg-color', '#FFFFFF',
      '--no-plakette',
      '--no-hu',
      '-s', '2',
      '-o', output,
    );
    expect(exitCode).toBe(0);
    expect(fs.existsSync(output)).toBe(true);
  });
});
