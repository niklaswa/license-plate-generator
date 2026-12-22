import type { CleanMask, ShadeJob } from './shade';

interface Shaded {
  pixels: Uint8ClampedArray<ArrayBuffer>;
  clean: CleanMask | null;
}

type Answer = (Shaded & { id: number; error?: undefined }) | { id: number; error: string };

let worker: Worker | undefined;
let lastId = 0;
const waiting = new Map<number, { resolve: (result: Shaded) => void; reject: (error: Error) => void }>();

function startWorker(): Worker {
  const started = new Worker(new URL('./shade.worker.ts', import.meta.url));
  started.onmessage = ({ data }: MessageEvent<Answer>) => {
    const job = waiting.get(data.id);
    waiting.delete(data.id);
    if (data.error === undefined) job?.resolve(data);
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
export function shadeInWorker(job: ShadeJob): Promise<Shaded> {
  worker ??= startWorker();
  const id = ++lastId;
  const { surface, relief } = job;
  return new Promise((resolve, reject) => {
    waiting.set(id, { resolve, reject });
    worker!.postMessage({ id, job }, [surface.pixels.buffer, relief.letters.buffer, relief.rim.buffer] as Transferable[]);
  });
}
