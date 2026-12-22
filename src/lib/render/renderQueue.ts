import type { PlateConfig } from '../plate/types';
import { renderPlate } from './renderPlate';

let last: Promise<unknown> = Promise.resolve();

const nextTask = () => new Promise<void>((resolve) => setTimeout(resolve));

/**
 * Renders one plate after the other, so that typing stays smooth while the
 * thumbnails update. Returns null if the image isn't needed any more.
 */
export function queueRender(config: PlateConfig, scale: number, signal: AbortSignal): Promise<HTMLCanvasElement | null> {
  const result = last.then(async () => {
    if (signal.aborted) return null;
    await nextTask();
    return signal.aborted ? null : renderPlate(config, scale);
  });
  last = result.catch(() => undefined);
  return result;
}
