import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { Worker } from 'node:worker_threads';
import type { PlateConfig } from '../src/lib/plate/types';
import { readJson, readScale } from './args';
import { CliError } from './errors';
import { createPlate } from './settings';

export interface Job {
  file: string;
  config: PlateConfig;
  scale: number;
}

/** What a thread answers after every plate. */
export interface Result {
  file: string;
  error?: string;
}

/** Checks the whole file first, so that a mistake doesn't show up halfway through. */
export function readBatch(file: string, outdir: string, defaultScale: number): Job[] {
  const entries = readJson(file);
  if (!Array.isArray(entries) || entries.length === 0) throw new CliError('The batch file must contain a non-empty JSON array.');

  const folder = path.resolve(outdir);
  const files = new Set<string>();
  return entries.map((entry, index) => {
    const name = typeof entry?.filename === 'string' ? entry.filename : '';
    if (!name) throw new CliError(`Entry ${index} is missing "filename".`);
    const target = path.resolve(folder, name);
    if (!target.startsWith(folder.endsWith(path.sep) ? folder : folder + path.sep)) throw new CliError(`Entry ${index} ("${name}") is outside of the output folder.`);
    if (files.has(target)) throw new CliError(`Entry ${index} ("${name}") has the same filename as an earlier one.`);
    files.add(target);
    if (!entry.config) throw new CliError(`Entry ${index} ("${name}") is missing "config".`);
    try {
      return {
        file: target,
        config: createPlate(entry.config),
        scale: entry.scale === undefined ? defaultScale : readScale(entry.scale, '"scale"'),
      };
    } catch (error) {
      if (error instanceof CliError) throw new CliError(`Entry ${index} ("${name}"):\n${error.message}`);
      throw error;
    }
  });
}

/** Renders in several threads. Calls back after every plate. */
export async function runBatch(jobs: Job[], threads: number, onResult: (result: Result) => void): Promise<void> {
  for (const folder of new Set(jobs.map(({ file }) => path.dirname(file)))) await mkdir(folder, { recursive: true });

  let next = 0;
  const runThread = () => new Promise<void>((resolve, reject) => {
    const worker = new Worker(new URL('./worker.mjs', import.meta.url));
    const sendNext = () => worker.postMessage(next < jobs.length ? jobs[next++] : null);
    worker.on('message', (result: Result) => {
      onResult(result);
      sendNext();
    });
    worker.on('error', reject);
    worker.on('exit', () => resolve());
    sendNext();
  });
  await Promise.all(Array.from({ length: Math.min(threads, jobs.length) }, runThread));
}
