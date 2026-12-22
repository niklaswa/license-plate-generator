import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { HELP, readArguments, type Arguments } from './args';
import { readBatch, runBatch } from './batch';
import { CliError } from './errors';
import { renderPng } from './renderPng';
import { createPlate } from './settings';

async function renderOne({ settings, scale, base64, output }: Arguments) {
  const image = await renderPng(createPlate(settings), scale);
  if (base64) {
    process.stdout.write(image.toString('base64'));
  } else if (output === '-') {
    process.stdout.write(image);
  } else {
    await writeFile(output, image);
    console.log(`Plate saved to ${path.resolve(output)}`);
  }
}

async function renderBatch(batch: string, { outdir, scale, concurrency }: Arguments) {
  const jobs = readBatch(batch, outdir, scale);
  let done = 0;
  let failed = 0;
  await runBatch(jobs, concurrency, ({ file, error }) => {
    const progress = `[${++done}/${jobs.length}] ${path.relative(path.resolve(outdir), file)}`;
    if (error === undefined) return console.log(progress);
    failed++;
    console.error(`${progress} failed: ${error}`);
  });
  console.log(`${jobs.length - failed} of ${jobs.length} plates saved to ${path.resolve(outdir)}`);
  if (failed > 0) process.exitCode = 1;
}

async function main() {
  const args = readArguments(process.argv.slice(2));
  if (args.help) console.log(HELP);
  else if (args.batch !== undefined) await renderBatch(args.batch, args);
  else await renderOne(args);
}

main().catch((error: unknown) => {
  console.error(error instanceof CliError ? `Error: ${error.message}` : error);
  process.exitCode = 1;
});
