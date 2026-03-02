#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import type { PlateConfig } from '../src/types/plate';
import { parseArgs, HELP_TEXT } from './args';
import { CliError } from './error';
import type { Renderer } from './render';
import { resolveOutDir, withRenderer, type BatchEntry } from './render';
import { readJsonFile, colors, promisePool } from './util';
import { validate } from './validate';

function formatErrors(errors: string[]): string {
  return errors.map((e) => `  ${colors.red('•')} ${e}`).join('\n');
}

function validateBatchEntry(entry: Record<string, unknown>, index: number): BatchEntry {
  if (!entry.filename || typeof entry.filename !== 'string') {
    throw new CliError(`Entry ${index} is missing "filename".`);
  }
  if (!entry.config || typeof entry.config !== 'object') {
    throw new CliError(`Entry ${index} ("${entry.filename}") is missing "config" object.`);
  }
  const errors = validate(entry.config as Partial<PlateConfig>);
  if (errors.length > 0) {
    throw new CliError(`Entry ${index} ("${entry.filename}"):\n${formatErrors(errors)}`);
  }
  return {
    filename: entry.filename as string,
    config: entry.config as Partial<PlateConfig>,
    scale: typeof entry.scale === 'number' ? entry.scale : undefined,
  };
}

function loadBatchFile(filePath: string): BatchEntry[] {
  const data = readJsonFile(filePath, 'batch file');
  if (!Array.isArray(data) || data.length === 0) {
    throw new CliError('Batch file must contain a non-empty JSON array.');
  }
  return data.map((entry, i) => validateBatchEntry(entry, i));
}

function validateConfig(config: Partial<PlateConfig>): void {
  const errors = validate(config);
  if (errors.length > 0) {
    throw new CliError(`Validation failed:\n${formatErrors(errors)}`);
  }
}

async function renderBatchEntry(
  renderer: Renderer,
  entry: BatchEntry,
  defaultScale: number,
  outdir: string,
  counter: { done: number },
  total: number,
): Promise<boolean> {
  const outputPath = path.join(outdir, entry.filename);
  try {
    const pngBuffer = await renderer.renderPlate(entry.config, entry.scale ?? defaultScale);
    await fs.promises.writeFile(outputPath, pngBuffer);
    const completedCount = ++counter.done;
    console.log(`${colors.dim(`[${completedCount}/${total}]`)} ${colors.green('✓')} ${entry.filename}`);
    return true;
  } catch (err) {
    const completedCount = ++counter.done;
    console.error(`${colors.dim(`[${completedCount}/${total}]`)} ${colors.red('✗')} FAILED ${entry.filename}: ${(err as Error).message}`);
    return false;
  }
}

async function runBatch(entries: BatchEntry[], outdir: string, scale: number, concurrency: number, webAssetsDir: string): Promise<void> {
  const resolvedOutdir = path.resolve(outdir);
  await fs.promises.mkdir(resolvedOutdir, { recursive: true });

  await withRenderer(webAssetsDir, async (renderer) => {
    console.log(colors.bold(`Generating ${entries.length} plates...`));
    const counter = { done: 0 };
    const results = await promisePool(entries, concurrency, (entry) =>
      renderBatchEntry(renderer, entry, scale, resolvedOutdir, counter, entries.length),
    );
    const succeeded = results.filter(Boolean).length;
    console.log(`\n${colors.bold('Done.')} ${colors.green(`${succeeded}/${entries.length}`)} plates saved to ${colors.dim(resolvedOutdir)}`);
  });
}

async function writePlate(pngBuffer: Buffer, output: string, base64: boolean): Promise<void> {
  if (base64) {
    process.stdout.write(pngBuffer.toString('base64'));
  } else if (output === '-') {
    process.stdout.write(pngBuffer);
  } else {
    const outputPath = path.resolve(output);
    await fs.promises.writeFile(outputPath, pngBuffer);
    console.log(`${colors.green('✓')} Plate saved to ${colors.dim(outputPath)}`);
  }
}

async function runSingle(config: Partial<PlateConfig>, output: string, scale: number, base64: boolean, webAssetsDir: string): Promise<void> {
  validateConfig(config);

  if (!base64 && output !== '-') {
    console.log(colors.bold('Generating plate...'));
  }

  await withRenderer(webAssetsDir, async (renderer) => {
    const pngBuffer = await renderer.renderPlate(config, scale);
    await writePlate(pngBuffer, output, base64);
  });
}

async function main() {
  const args = parseArgs(process.argv);

  if (args.help) {
    console.log(HELP_TEXT);
  } else {
    if (args.batch) {
      await runBatch(loadBatchFile(args.batch), args.outdir, args.scale, args.concurrency, resolveOutDir());
    } else {
      await runSingle(args.config, args.output, args.scale, args.base64, resolveOutDir());
    }
  }

}

main().catch((err) => {
  const message = err instanceof CliError ? err.message : `Unexpected error: ${(err as Error).message}`;
  console.error(`${colors.red('Error:')} ${message}`);
  process.exit(1);
});
