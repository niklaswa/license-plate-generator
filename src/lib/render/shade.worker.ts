import { shade, type ShadeJob } from './shade';

self.onmessage = ({ data }: MessageEvent<{ id: number; job: ShadeJob }>) => {
  const { pixels } = data.job.surface;
  try {
    const clean = shade(data.job);
    self.postMessage({ id: data.id, pixels, clean }, { transfer: clean ? [pixels.buffer, clean.buffer] : [pixels.buffer] });
  } catch (error) {
    self.postMessage({ id: data.id, error: String(error) });
  }
};
