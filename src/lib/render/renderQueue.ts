let last: Promise<unknown> = Promise.resolve();

const nextTask = () => new Promise<void>((resolve) => setTimeout(resolve));

/**
 * Renders one plate after the other, so that typing stays smooth while the
 * thumbnails update. Returns null if the image isn't needed any more.
 */
export function queueRender<T>(render: () => Promise<T>, signal: AbortSignal): Promise<T | null> {
  const result = last.then(async () => {
    if (signal.aborted) return null;
    await nextTask();
    return signal.aborted ? null : render();
  });
  last = result.catch(() => undefined);
  return result;
}
