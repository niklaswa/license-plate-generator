import type { PlateStyle } from '../plate/types';
import { traceReflectiveMark } from './marks';
import { traceYearSticker } from './yearStickers';
import type { PlateLayout } from './layout';
import type { PlateImages } from './assets';
import { drawCircle, drawContained } from './shapes';
import type { Context } from './text';

/** The moving light doesn't need the full resolution. */
const DOWNSCALE = 2;

/** Which parts of a plate catch the light when it moves. */
export interface Shine {
  width: number;
  height: number;
  /** Pixels per mm. */
  scale: number;
  /** Opaque where nothing covers the plate, e.g. dirt or snow. */
  gloss: HTMLCanvasElement;
  /** Opaque on seals, stickers and coats of arms. */
  hologram: HTMLCanvasElement;
  /** Round stickers, in mm. */
  discs: { x: number; y: number; radius: number }[];
  /** Strength of the reflection. */
  glare: number;
}

const GLARE: Record<PlateStyle, number> = {
  normal: 0.26,
  acrylic: 0.55,
  '3d-black-glossy': 0.42,
  '3d-black-matte': 0.14,
  '3d-carbon-glossy': 0.42,
  '3d-carbon-matte': 0.16,
};

interface ShineSource {
  image: HTMLCanvasElement;
  scale: number;
  layout: PlateLayout;
  images: PlateImages;
  style: PlateStyle;
  /** Opaque where no effect has changed the image. */
  clean: HTMLCanvasElement | null;
}

export function createShine({ image, scale, layout, images, style, clean }: ShineSource): Shine {
  const width = Math.round(image.width / DOWNSCALE);
  const height = Math.round(image.height / DOWNSCALE);
  const discs = layout.stickers
    .flatMap(({ inspection, seal }) => [inspection, seal])
    .filter((circle) => circle !== null)
    .map(({ x, y, diameter }) => ({ x, y, radius: diameter / 2 }));

  const createMask = (draw: (ctx: Context) => void) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;
    draw(ctx);
    if (clean) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'destination-in';
      ctx.drawImage(clean, 0, 0, width, height);
    }
    return canvas;
  };

  return {
    width,
    height,
    scale: scale / DOWNSCALE,
    discs,
    glare: GLARE[style],
    gloss: createMask((ctx) => ctx.drawImage(image, 0, 0, width, height)),
    hologram: createMask((ctx) => {
      ctx.scale(scale / DOWNSCALE, scale / DOWNSCALE);
      for (const { inspection, seal } of layout.stickers) {
        // The inspection sticker is printed on plainer foil than the seal.
        if (inspection) drawCircle(ctx, inspection.x, inspection.y, inspection.diameter / 2, { fill: 'rgb(0 0 0 / 0.5)' });
        if (seal) drawCircle(ctx, seal.x, seal.y, seal.diameter / 2, { fill: '#000000' });
      }
      ctx.beginPath();
      for (const { mark, x, y } of layout.marks) traceReflectiveMark(ctx, mark, x, y);
      for (const { sticker, x, y } of layout.yearStickers) traceYearSticker(ctx, sticker, x, y);
      ctx.fill();
      for (const { box, image: path, caption } of layout.emblems) {
        const emblem = images.get(path);
        if (emblem) drawContained(ctx, emblem, caption ? { ...box, height: box.height - 9 } : box);
      }
    }),
  };
}

export interface LightPosition {
  /** From -1 (left, top) to 1 (right, bottom). */
  x: number;
  y: number;
  /** From 0 (no light) to 1. */
  strength: number;
}

/** Draws the light for one frame. The layer is laid over the finished plate. */
export function drawShine(ctx: Context, layer: Context, shine: Shine, light: LightPosition) {
  const { width, height } = shine;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, width, height);
  if (light.strength < 0.005) return;

  ctx.globalAlpha = light.strength;
  drawRainbow(ctx, shine, light);
  drawDiscs(ctx, shine, light);
  keepInside(ctx, shine.hologram);

  layer.globalCompositeOperation = 'source-over';
  layer.clearRect(0, 0, width, height);
  drawGlare(layer, shine, light);
  keepInside(layer, shine.gloss);
  ctx.drawImage(layer.canvas, 0, 0);
}

function keepInside(ctx: Context, mask: HTMLCanvasElement) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'destination-in';
  ctx.drawImage(mask, 0, 0);
  ctx.restore();
}

/** Diagonal bands of colour that wander across all holograms. */
function drawRainbow(ctx: Context, { width, height, scale }: Shine, { x, y }: LightPosition) {
  const period = 58 * scale;
  const shift = (x * 1.6 + y * 0.9) * period;
  const count = Math.ceil((width + height) / period) + 4;
  const start = (shift % period) - 2 * period;
  const gradient = ctx.createLinearGradient(start, 0, start + count * period * 0.87, count * period * 0.5);
  for (let i = 0; i < count; i++) {
    addStops(gradient, i / count, 1 / count, [
      [0, 'rgba(255,255,255,0)'],
      [0.25, 'rgba(90,190,255,0.3)'],
      [0.42, 'rgba(190,120,255,0.34)'],
      [0.52, 'rgba(255,255,255,0.62)'],
      [0.62, 'rgba(255,205,90,0.34)'],
      [0.8, 'rgba(90,255,180,0.28)'],
    ]);
  }
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}

function addStops(gradient: CanvasGradient, from: number, length: number, stops: [number, string][]) {
  for (const [position, color] of stops) gradient.addColorStop(Math.min(1, from + position * length), color);
}

/** Rays that turn around the middle of a sticker, as on real hologram foil. */
function drawDiscs(ctx: Context, { discs, scale }: Shine, { x, y }: LightPosition) {
  const rays = 4;
  for (const disc of discs) {
    const gradient = ctx.createConicGradient(x * 2.4 - y * 1.7, disc.x * scale, disc.y * scale);
    for (let i = 0; i < rays; i++) {
      addStops(gradient, i / rays, 1 / rays, [
        [0, 'rgba(255,255,255,0)'],
        [0.3, 'rgba(255,90,160,0.18)'],
        [0.45, 'rgba(255,230,110,0.24)'],
        [0.55, 'rgba(255,255,255,0.38)'],
        [0.65, 'rgba(100,240,220,0.24)'],
        [0.8, 'rgba(110,130,255,0.18)'],
      ]);
    }
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(disc.x * scale, disc.y * scale, disc.radius * scale, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Reflection of a lamp that slides over the surface, against the tilt. */
function drawGlare(ctx: Context, { width, height, glare }: Shine, { x, y, strength }: LightPosition) {
  const middle = width * (0.5 + x * 0.55) + height * y * 0.6;
  const half = width * 0.24;
  const slope = height * 0.45;
  const gradient = ctx.createLinearGradient(middle - half, height / 2 - slope, middle + half, height / 2 + slope);
  const white = (alpha: number) => `rgba(255,255,255,${alpha * glare * strength})`;
  gradient.addColorStop(0, white(0));
  gradient.addColorStop(0.3, white(0.35));
  gradient.addColorStop(0.42, white(1));
  gradient.addColorStop(0.55, white(0.9));
  gradient.addColorStop(0.62, white(0.3));
  gradient.addColorStop(0.7, white(0.42));
  gradient.addColorStop(1, white(0));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}
