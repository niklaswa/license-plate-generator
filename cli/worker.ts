import { writeFile } from 'node:fs/promises';
import { parentPort } from 'node:worker_threads';
import type { Job, Result } from './batch';
import { renderPng } from './renderPng';

const port = parentPort!;

port.on('message', async (job: Job | null) => {
  if (!job) return port.close();
  const result: Result = { file: job.file };
  try {
    await writeFile(job.file, await renderPng(job.config, job.scale));
  } catch (error) {
    result.error = (error as Error).message;
  }
  port.postMessage(result);
});
