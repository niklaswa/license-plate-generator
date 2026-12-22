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
}

/** Everything that happens to the flat drawing, pixel by pixel. */
export function shade({ surface, relief, style, effects, textColor }: ShadeJob) {
  applyMaterial(surface, relief, style, textColor);
  for (const effect of effects) EFFECTS[effect](surface, relief.letters);
}
