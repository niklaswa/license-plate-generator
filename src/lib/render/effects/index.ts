import type { PlateEffect } from '../../plate/types';
import type { Surface } from '../surface';
import { paintBugs } from './bugs';
import { paintDirt } from './dirt';
import { paintDroppings } from './droppings';
import { paintLeaf } from './leaf';
import { paintRain } from './rain';
import { paintScratches } from './scratches';
import { paintSnow } from './snow';

/** Effects get the finished plate and a mask of its letters. Sizes are in mm. */
export type EffectPainter = (surface: Surface, letters: Float32Array) => void;

export const EFFECTS: Record<PlateEffect, EffectPainter> = {
  scratches: paintScratches,
  dirt: paintDirt,
  bugs: paintBugs,
  droppings: paintDroppings,
  rain: paintRain,
  snow: paintSnow,
  leaf: paintLeaf,
};
