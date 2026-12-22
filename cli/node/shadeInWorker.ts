import type * as browser from '../../src/lib/render/shadeInWorker';
import { shade } from '../../src/lib/render/shade';

/** Nothing to keep responsive here. Batches run in several threads anyway, see batch.ts. */
export const shadeInWorker: typeof browser.shadeInWorker = async (job) => {
  const clean = shade(job);
  return { pixels: job.surface.pixels as Uint8ClampedArray<ArrayBuffer>, clean };
};
