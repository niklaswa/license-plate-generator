import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { loadImage } from '@napi-rs/canvas';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { COUNTRY_CODES, PLATE_EFFECTS, PLATE_STYLES } from '../../src/lib/plate/types';

const exec = promisify(execFile);
const root = path.resolve(__dirname, '../..');
const cli = path.join(root, 'out-cli/index.mjs');
let folder: string;

/** Runs the finished command line tool. */
const run = (...args: string[]) => exec(process.execPath, [cli, ...args], { cwd: folder, encoding: 'buffer', maxBuffer: 1e8 });
const fails = (...args: string[]) => run(...args).then(
  () => { throw new Error('It should have failed'); },
  (error: { code: number; stderr: Buffer }) => ({ code: error.code, message: error.stderr.toString() }),
);

beforeAll(async () => {
  await exec(process.execPath, [path.join(root, 'cli/build.mjs')]);
  folder = await mkdtemp(path.join(tmpdir(), 'license-plate-gen-'));
}, 30_000);

afterAll(() => rm(folder, { recursive: true, force: true }));

async function runBatch(entries: unknown, ...args: string[]) {
  await writeFile(path.join(folder, 'batch.json'), JSON.stringify(entries));
  return ['--batch', 'batch.json', ...args];
}

describe('command line', { timeout: 60_000 }, () => {
  it('explains itself', async () => {
    expect((await run('--help')).stdout.toString()).toContain('Usage:');
  });

  it('writes a file in the requested size', async () => {
    await run('-c', 'D', '--city-code', 'M', '--letters', 'AB', '--numbers', '1234', '-s', '2', '-o', 'plate.png');
    const image = await loadImage(path.join(folder, 'plate.png'));
    expect([image.width, image.height]).toEqual([1046, 226]); // 520 x 110 mm and the white edge
  });

  it('writes the same image to stdout and as base64', async () => {
    const [binary, base64] = await Promise.all([run('-c', 'NL', '-o', '-'), run('-c', 'NL', '--base64')]);
    expect(binary.stdout.subarray(1, 4).toString()).toBe('PNG');
    expect(base64.stdout.toString()).toBe(binary.stdout.toString('base64'));
  });

  it('exits with an error', async () => {
    const { code, message } = await fails('-c', 'XX');
    expect(code).toBe(1);
    expect(message).toContain('Invalid country');
  });

  it('renders every country, style and effect in a batch', async () => {
    const entries = [
      ...COUNTRY_CODES.map((country) => ({ filename: `countries/${country}.png`, config: { country } })),
      ...PLATE_STYLES.map((style) => ({ filename: `${style}.png`, config: { country: 'A', style } })),
      ...PLATE_EFFECTS.map((effect) => ({ filename: `${effect}.png`, config: { country: 'A', effects: [effect] } })),
      { filename: 'large.png', scale: 2, config: { country: 'GB', ukFlag: true } },
    ];
    await run(...await runBatch(entries, '--outdir', 'out', '-s', '1', '--concurrency', '2'));

    const images = await Promise.all(entries.map(({ filename }) => readFile(path.join(folder, 'out', filename))));
    expect(new Set(images.map((image) => image.toString('base64'))).size).toBe(entries.length - 1); // the normal style is Austria's example
    expect((await loadImage(images.at(-1)!)).width).toBe(1046);
  });

  it('checks a batch before it starts', async () => {
    const good = { filename: 'good.png', config: { country: 'NL' } };
    const cases: [unknown, string][] = [
      [[], 'non-empty'],
      [[good, { config: { country: 'D' } }], 'Entry 1 is missing "filename"'],
      [[good, { filename: 'bad.png' }], 'missing "config"'],
      [[good, { filename: 'bad.png', config: { country: 'XX' } }], 'Entry 1 ("bad.png")'],
      [[good, { filename: '../bad.png', config: { country: 'D' } }], 'outside of the output folder'],
      [[good, good], 'same filename'],
    ];
    for (const [entries, message] of cases) {
      expect((await fails(...await runBatch(entries))).message).toContain(message);
    }
    expect(existsSync(path.join(folder, 'good.png'))).toBe(false);
  });
});
