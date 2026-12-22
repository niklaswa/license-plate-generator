import type { ShadeJob } from './shade';

type Pixels = Uint8ClampedArray<ArrayBuffer>;
type Answer = { id: number; pixels: Pixels; error?: undefined } | { id: number; error: string };

let worker: Worker | undefined;
let lastId = 0;
const waiting = new Map<number, { resolve: (pixels: Pixels) => void; reject: (error: Error) => void }>();

function startWorker(): Worker {
  const started = new Worker(new URL('./shade.worker.ts', import.meta.url));
  started.onmessage = ({ data }: MessageEvent<Answer>) => {
    const job = waiting.get(data.id);
    waiting.delete(data.id);
    if (data.error === undefined) job?.resolve(data.pixels);
    else job?.reject(new Error(data.error));
  };
  started.onerror = (event) => {
    for (const { reject } of waiting.values()) reject(new Error(event.message || 'The worker failed to start'));
    waiting.clear();
    started.terminate();
    worker = undefined;
  };
  return started;
}

/** Calculates the image in the background, so the page stays responsive. */
export function shadeInWorker(job: ShadeJob): Promise<Pixels> {
  worker ??= startWorker();
  const id = ++lastId;
  const { surface, relief } = job;
  return new Promise((resolve, reject) => {
    waiting.set(id, { resolve, reject });
    worker!.postMessage({ id, job }, [surface.pixels.buffer, relief.letters.buffer, relief.rim.buffer] as Transferable[]);
  });
}
