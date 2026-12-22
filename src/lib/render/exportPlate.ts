import { getPlateText } from '../plate/countries';
import type { PlateConfig } from '../plate/types';
import { renderPlate } from './renderPlate';

/** Limits of Tesla's licence plate images. */
export const MAX_EXPORT_SIZE = { width: 420, height: 200 };
/** Pixels per mm for the preview; the file is scaled down from the same image. */
export const RENDER_SCALE = 3;
const MAX_NAME_LENGTH = 26;

/** Tesla only accepts letters and digits, 32 characters at most. */
export function getFileName(config: PlateConfig): string {
  const name = getPlateText(config)
    .normalize('NFKD')
    .replace(/[^a-zA-Z0-9]/g, '')
    .slice(0, MAX_NAME_LENGTH);
  return `Plate${name}.png`;
}

export async function downloadPlate(config: PlateConfig): Promise<void> {
  const canvas = shrink(await renderPlate(config, RENDER_SCALE), MAX_EXPORT_SIZE);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('The browser returned no image');

  const link = document.createElement('a');
  link.download = getFileName(config);
  link.href = URL.createObjectURL(blob);
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}

/** Fits the image into a size. Halving it step by step keeps fine details smooth. */
function shrink(image: HTMLCanvasElement, max: { width: number; height: number }): HTMLCanvasElement {
  const scale = Math.min(max.width / image.width, max.height / image.height);
  const target = { width: Math.round(image.width * scale), height: Math.round(image.height * scale) };
  let current = image;
  while (current.width > target.width) {
    const next = document.createElement('canvas');
    next.width = Math.max(target.width, Math.ceil(current.width / 2));
    next.height = Math.max(target.height, Math.ceil(current.height / 2));
    const ctx = next.getContext('2d')!;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(current, 0, 0, next.width, next.height);
    current = next;
  }
  return current;
}
