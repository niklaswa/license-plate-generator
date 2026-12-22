import type { PlateStyle } from '../plate/types';
import { fractalNoise, noise } from './noise';
import {
  blur, mix, paintLit, paintShadow, sample, smoothstep, type Color, type Material, type Surface,
} from './surface';

/** Reflective film on stamped aluminium. */
const FILM: Material = { ambient: 0.5, exposure: 0.945, specular: 0.05, shininess: 30, reflection: 0.02 };
const ACRYLIC: Material = { ambient: 0.75, exposure: 0.93, specular: 0.3, shininess: 90, reflection: 0.24 };
const GLOSSY_LETTERS: Material = { ambient: 0.5, specular: 0.55, shininess: 70, reflection: 0.3 };
const GLOSSY_CARBON: Material = { ...GLOSSY_LETTERS, reflection: 0.2 };
const MATTE_LETTERS: Material = { ambient: 0.45, specular: 0.2, shininess: 7, reflection: 0.015 };

/** Height of stamped letters and of the glued-on 3D letters in mm. */
const STAMPED = 1.8;
const LETTER_BEVEL = 0.8;
/** How far the side walls of 3D letters are visible, seen slightly from below. */
const WALL = { x: 0.75, y: 2.1 };

export interface Relief {
  /** 1 where a letter is. */
  letters: Float32Array;
  /** 1 on the raised edge of the plate. */
  rim: Float32Array;
}

/**
 * Turns the flat drawing into the chosen material. For the 3D styles the
 * letters aren't part of the drawing yet, they are put on top here.
 */
export function applyMaterial(surface: Surface, { letters, rim }: Relief, style: PlateStyle, textColor: Color) {
  if (style === 'acrylic') {
    // Smooth sheet with a polished edge, the print lies underneath.
    const edge = blur(surface, rim, 1.2);
    const heights = edge.map((value) => -1.6 * value);
    paintLit(surface, { heights, material: ACRYLIC });
    return;
  }

  const raised = is3d(style) ? rim : rim.map((value, index) => Math.max(value, letters[index]));
  const heights = blur(surface, raised, 1.1);
  shapeFilm(surface, heights);
  paintLit(surface, { heights, material: FILM });
  if (is3d(style)) paintLetters(surface, letters, style, textColor);
}

export const is3d = (style: PlateStyle) => style.startsWith('3d');

/** The sheet bulges slightly and the film on it is never perfectly smooth. */
function shapeFilm({ width, height, scale }: Surface, heights: Float32Array) {
  const middle = height / scale / 2;
  for (let i = 0; i < heights.length; i++) {
    const x = (i % width) / scale;
    const y = Math.floor(i / width) / scale;
    heights[i] = heights[i] * STAMPED + 0.018 * noise(x * 1.4, y * 1.4, 1) + 0.7 * noise(x / 42, y / 42, 2) - 0.0005 * (y - middle) ** 2;
  }
}

function paintLetters(surface: Surface, letters: Float32Array, style: PlateStyle, textColor: Color) {
  const glossy = style.endsWith('glossy');
  const carbon = style.startsWith('3d-carbon');

  paintShadow(surface, letters, { dx: 3.2, dy: 4.6, softness: 2.6, strength: 0.42 });
  paintShadow(surface, letters, { dx: 1.4, dy: 2.8, softness: 0.8, strength: 0.5 });
  paintWalls(surface, letters, glossy, carbon ? [18, 18, 19] : textColor);

  const heights = blur(surface, letters, LETTER_BEVEL);
  for (let i = 0; i < heights.length; i++) heights[i] = 1.5 * smoothstep(0.45, 1, heights[i]);
  const material = !glossy ? MATTE_LETTERS : carbon ? GLOSSY_CARBON : GLOSSY_LETTERS;

  if (carbon) {
    paintLit(surface, { heights, material, opacity: letters, color: glossy ? glossyCarbon : matteCarbon });
  } else {
    paintLit(surface, {
      heights,
      material,
      opacity: letters,
      color: glossy ? () => textColor : (x, y) => mattePlastic(textColor, x, y),
    });
  }
}

/** Sides of the letters. Close to the plate they pick up its light. */
function paintWalls(surface: Surface, letters: Float32Array, glossy: boolean, color: Color) {
  const { width, height, scale, pixels } = surface;
  const steps = Math.max(2, Math.ceil(WALL.y * scale));
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = y * width + x;
      if (letters[index] >= 0.999) continue;
      let cover = 0;
      let depth = 1;
      for (let step = 1; step <= steps; step++) {
        const t = step / steps;
        const value = sample(surface, letters, x - WALL.x * scale * t, y - WALL.y * scale * t);
        if (value > cover) {
          if (cover < 0.5) depth = t;
          cover = value;
          if (cover > 0.99) break;
        }
      }
      if (cover === 0) continue;
      const glow = (glossy ? 62 : 34) * depth * depth;
      const pixel = index * 4;
      for (let channel = 0; channel < 3; channel++) {
        pixels[pixel + channel] = mix(pixels[pixel + channel], color[channel] * 0.55 + glow, cover);
      }
    }
  }
}

/** Fine grain that keeps matte plastic from looking like a flat fill. */
function mattePlastic(color: Color, x: number, y: number): Color {
  const grain = 14 + 16 * noise(x * 3.2, y * 3.2, 5) + 8 * fractalNoise(x / 25, y / 25, 2, 6);
  return [color[0] + grain, color[1] + grain, color[2] + grain * 1.03];
}

const glossyCarbon = (x: number, y: number) => carbonWeave(x, y, 1);
const matteCarbon = (x: number, y: number) => carbonWeave(x, y, 0.72);

const TOW = 2.6;
const FACET: Color = [0, 0, 0];

/**
 * 2x2 twill: every bundle of fibres runs over two others and then under two.
 * Bundles across reflect more light than those along, which gives the
 * typical diagonal pattern.
 */
function carbonWeave(x: number, y: number, contrast: number): Color {
  const column = Math.floor(x / TOW);
  const row = Math.floor(y / TOW);
  const along = (((column + row) % 4) + 4) % 4 < 2;
  const across = along ? x / TOW - column : y / TOW - row;
  const length = along ? y : x;
  const position = ((along ? row + column : column + row) % 2) + (along ? y / TOW - row : x / TOW - column);
  const round = Math.sin(across * Math.PI); // each bundle is slightly curved
  const dip = Math.sin((position / 2) * Math.PI); // and dives under the next one
  const fibres = noise((along ? x : y) * 9, length * 0.35, 8);
  const brightness = (along ? 20 : 62) * (0.45 + 0.55 * round) * (0.55 + 0.45 * dip) + 14 * fibres;
  FACET[0] = 7 + brightness * contrast;
  FACET[1] = 7.5 + brightness * contrast;
  FACET[2] = 8.5 + brightness * contrast * 1.03;
  return FACET;
}
