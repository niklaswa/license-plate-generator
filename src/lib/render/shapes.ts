import type { Context } from './text';

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function inset(rect: Rect, by: number): Rect {
  return { x: rect.x + by, y: rect.y + by, width: rect.width - 2 * by, height: rect.height - 2 * by };
}

export function fillRoundedRect(ctx: Context, rect: Rect, radius: number, fill: string | CanvasGradient) {
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.width, rect.height, Math.max(0, radius));
  ctx.fillStyle = fill;
  ctx.fill();
}

export function drawCircle(ctx: Context, x: number, y: number, radius: number, options: { fill?: string; stroke?: string; lineWidth?: number }) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  if (options.fill) {
    ctx.fillStyle = options.fill;
    ctx.fill();
  }
  if (options.stroke) {
    ctx.strokeStyle = options.stroke;
    ctx.lineWidth = options.lineWidth ?? 1;
    ctx.stroke();
  }
}

/** Draws an image as large as possible inside a box, centred. */
export function drawContained(ctx: Context, image: HTMLCanvasElement, box: Rect) {
  const scale = Math.min(box.width / image.width, box.height / image.height);
  const width = image.width * scale;
  const height = image.height * scale;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, box.x + (box.width - width) / 2, box.y + (box.height - height) / 2, width, height);
}
