import type { PlateEffect, PlateStyle } from '../plate/types';
import { EFFECTS } from './effects';
import { applyMaterial, type Relief } from './materials';
import type { Color, Surface } from './surface';

export interface ShadeJob {
  surface: Surface;
  relief: Relief;
  style: PlateStyle;
  effects: PlateEffect[];
  textColor: Color;
  /** Also find out which parts of the plate the effects leave visible. */
  findClean: boolean;
}

/** An image that is opaque where no effect covers the plate. */
export type CleanMask = Uint8ClampedArray<ArrayBuffer>;

/** Everything that happens to the flat drawing, pixel by pixel. */
export function shade({ surface, relief, style, effects, textColor, findClean }: ShadeJob): CleanMask | null {
  applyMaterial(surface, relief, style, textColor);
  const before = findClean && effects.length > 0 ? surface.pixels.slice() : null;
  for (const effect of effects) EFFECTS[effect](surface, relief.letters);
  return before && compare(before, surface.pixels);
}

/** The more a pixel has changed, the less of the plate is still visible. */
function compare(before: Uint8ClampedArray, after: Uint8ClampedArray): CleanMask {
  const tolerance = 12;
  const mask = new Uint8ClampedArray(before.length);
  for (let i = 0; i < before.length; i += 4) {
    const change = Math.max(
      Math.abs(before[i] - after[i]), Math.abs(before[i + 1] - after[i + 1]), Math.abs(before[i + 2] - after[i + 2]),
    );
    mask[i + 3] = 255 - (change - tolerance) * 4;
  }
  return mask;
}
