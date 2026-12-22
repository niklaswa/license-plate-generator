import type { Context } from './text';

/**
 * Lighting for everything that isn't flat: a height map gives every pixel a
 * direction it faces, and from that follow light, shine and reflections.
 */

export type Color = [red: number, green: number, blue: number];

/** The image while it is being worked on, with one value per pixel for heights and masks. */
export interface Surface {
  width: number;
  height: number;
  /** Pixels per millimetre. */
  scale: number;
  /** RGBA, as in ImageData. */
  pixels: Uint8ClampedArray;
}

export interface Material {
  /** Share of the light that reaches every side equally. */
  ambient: number;
  /** Brightness of a flat area, below 1 to leave room for highlights. */
  exposure?: number;
  /** Strength and sharpness of highlights. */
  specular: number;
  shininess: number;
  /** How much of the surroundings is mirrored, 0 for matte surfaces. */
  reflection: number;
}

/** Light falls from the top left, like in the rest of the picture. */
export const LIGHT = normalize(-0.5, -0.72, 0.8);
const HALFWAY = normalize(LIGHT[0], LIGHT[1], LIGHT[2] + 1);

function normalize(x: number, y: number, z: number): [number, number, number] {
  const length = Math.hypot(x, y, z);
  return [x / length, y / length, z / length];
}

export const clamp = (value: number, min = 0, max = 1) => (value < min ? min : value > max ? max : value);

export function smoothstep(from: number, to: number, value: number): number {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
}

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export const mixColor = (a: Color, b: Color, t: number): Color => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

/** Workers have no document, and only canvases of the document can use its fonts everywhere. */
function createContext(width: number, height: number): Context {
  if (typeof document === 'undefined') {
    // Same drawing methods, only the type differs.
    return new OffscreenCanvas(width, height).getContext('2d', { willReadFrequently: true }) as unknown as Context;
  }
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext('2d', { willReadFrequently: true })!;
}

/** Draws on an empty canvas of the same size and returns its opacity per pixel. */
export function createMask(surface: Surface, draw: (ctx: Context) => void): Float32Array {
  const ctx = createContext(surface.width, surface.height);
  ctx.scale(surface.scale, surface.scale);
  draw(ctx);
  const { data } = ctx.getImageData(0, 0, surface.width, surface.height);
  const mask = new Float32Array(surface.width * surface.height);
  for (let i = 0; i < mask.length; i++) mask[i] = data[i * 4 + 3] / 255;
  return mask;
}

/** Soft blur with a radius in mm (three box blurs, close to a Gaussian). */
export function blur(surface: Surface, source: Float32Array, radius: number): Float32Array {
  const { width, height, scale } = surface;
  const size = Math.round((radius * scale) / 1.7);
  if (size < 1) return source;
  const result = source.slice();
  const buffer = new Float32Array(source.length);
  for (let pass = 0; pass < 3; pass++) {
    blurLines(result, buffer, height, width, 1, width, size);
    blurLines(buffer, result, width, height, width, 1, size);
  }
  return result;
}

function blurLines(from: Float32Array, to: Float32Array, lines: number, length: number, step: number, lineStep: number, size: number) {
  const weight = 1 / (2 * size + 1);
  for (let line = 0; line < lines; line++) {
    const start = line * lineStep;
    const last = start + (length - 1) * step;
    let sum = from[start] * (size + 1);
    for (let i = 1; i <= size; i++) sum += from[Math.min(start + i * step, last)];
    for (let i = 0; i < length; i++) {
      const index = start + i * step;
      to[index] = sum * weight;
      const enter = index + (size + 1) * step;
      const leave = index - size * step;
      sum += from[enter > last ? last : enter] - from[leave < start ? start : leave];
    }
  }
}

/** Value at a position that may lie outside of the image. */
export function sample(surface: Surface, field: Float32Array, x: number, y: number): number {
  const column = Math.round(x);
  const row = Math.round(y);
  if (column < 0 || row < 0 || column >= surface.width || row >= surface.height) return 0;
  return field[row * surface.width + column];
}

/**
 * What a shiny surface mirrors: a bright sky above, a dark ground below and a
 * lamp that shows up as a soft diagonal streak.
 */
function surroundings(u: number, v: number): number {
  const sky = smoothstep(0.45, -0.55, v);
  const diagonal = u + v * 0.55;
  const streak = smoothstep(-0.3, -0.24, diagonal) * smoothstep(0.02, -0.08, diagonal);
  const second = smoothstep(0.07, 0.1, diagonal) * smoothstep(0.17, 0.13, diagonal);
  return 0.1 + 0.5 * sky + 0.75 * streak + 0.4 * second;
}

/**
 * Lights the pixels of a layer and blends it onto the image. Without a colour
 * function the image itself is lit.
 */
export function paintLit(
  surface: Surface,
  layer: {
    heights: Float32Array;
    material: Material;
    opacity?: Float32Array;
    color?: (x: number, y: number, index: number) => Color;
  },
) {
  const { width, height, scale, pixels } = surface;
  const { heights, material, opacity, color } = layer;
  const { ambient, specular, shininess, reflection, exposure = 1 } = material;
  const base: Color = [0, 0, 0];

  for (let y = 0; y < height; y++) {
    const above = y > 0 ? -width : 0;
    const below = y < height - 1 ? width : 0;
    for (let x = 0; x < width; x++) {
      const index = y * width + x;
      const alpha = opacity ? opacity[index] : 1;
      if (alpha <= 0.003) continue;
      const pixel = index * 4;
      if (pixels[pixel + 3] === 0) continue;

      const slopeX = ((heights[index + (x < width - 1 ? 1 : 0)] - heights[index - (x > 0 ? 1 : 0)]) * scale) / 2;
      const slopeY = ((heights[index + below] - heights[index + above]) * scale) / 2;
      const nz = 1 / Math.sqrt(1 + slopeX * slopeX + slopeY * slopeY);
      const nx = -slopeX * nz;
      const ny = -slopeY * nz;

      const diffuse = Math.max(0, nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]) / LIGHT[2];
      const light = exposure * (ambient + (1 - ambient) * diffuse);
      let shine = 0;
      if (specular > 0) {
        const facing = Math.max(0, nx * HALFWAY[0] + ny * HALFWAY[1] + nz * HALFWAY[2]);
        shine += specular * Math.pow(facing, shininess);
      }
      if (reflection > 0) {
        // The viewing angle changes across the plate, so flat parts get a gradient too.
        const u = 2 * nz * nx + (x / width - 0.5) * 1.1;
        const v = 2 * nz * ny + (y / height - 0.5) * 0.5;
        const grazing = 1 - nz;
        shine += (reflection + 0.5 * grazing * grazing) * surroundings(u, v);
      }

      let source = base;
      if (color) {
        source = color(x / scale, y / scale, index);
      } else {
        base[0] = pixels[pixel];
        base[1] = pixels[pixel + 1];
        base[2] = pixels[pixel + 2];
      }
      for (let channel = 0; channel < 3; channel++) {
        const lit = source[channel] * light;
        const result = lit + (255 - Math.min(255, lit)) * Math.min(1, shine);
        pixels[pixel + channel] = mix(pixels[pixel + channel], result, alpha);
      }
    }
  }
}

/** Darkens the image below something that sticks out. Offsets and softness are in mm. */
export function paintShadow(surface: Surface, shape: Float32Array, options: { dx: number; dy: number; softness: number; strength: number }) {
  const { width, height, scale, pixels } = surface;
  const soft = blur(surface, shape, options.softness);
  const dx = Math.round(options.dx * scale);
  const dy = Math.round(options.dy * scale);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const shadow = sample(surface, soft, x - dx, y - dy) * options.strength;
      if (shadow <= 0.003) continue;
      const pixel = (y * width + x) * 4;
      // Shadows outdoors are lit by the blue sky.
      pixels[pixel] *= 1 - shadow;
      pixels[pixel + 1] *= 1 - shadow * 0.97;
      pixels[pixel + 2] *= 1 - shadow * 0.92;
    }
  }
}
