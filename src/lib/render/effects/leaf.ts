import { fractalNoise, noise } from '../noise';
import { clamp, mixColor, paintLit, paintShadow, smoothstep, type Color, type Surface } from '../surface';
import { eachPixelAround } from './stamp';

const LENGTH = 92;
const HALF_WIDTH = 27;
const VEINS = 9;

const YELLOW: Color = [226, 164, 44];
const ORANGE: Color = [198, 98, 30];
const BROWN: Color = [112, 58, 28];
const OLIVE: Color = [150, 138, 48];
const VEIN: Color = [236, 196, 112];
const LEAF = { ambient: 0.42, specular: 0.16, shininess: 16, reflection: 0.03 };

/** An autumn leaf stuck to the lower right corner. */
export function paintLeaf(surface: Surface) {
  const { width, height, scale } = surface;
  const centerX = width / scale - 66;
  const centerY = height / scale / 2 + 12;
  const angle = -0.42;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  const size = width * height;
  const opacity = new Float32Array(size);
  const heights = new Float32Array(size);
  const along = new Float32Array(size);
  const side = new Float32Array(size);
  const veins = new Float32Array(size);

  eachPixelAround(surface, centerX, centerY, LENGTH * 0.72, (index, dx, dy) => {
    // s runs from the stalk (0) to the tip (1), t is the distance from the midrib in mm.
    const s = (dx * cos + dy * sin) / LENGTH + 0.5;
    const bow = 7 * Math.sin(clamp(s, -0.2, 1.1) * Math.PI) - 2;
    const t = -dx * sin + dy * cos + bow;

    if (s < 0.02) {
      const stalk = 0.95 + 0.6 * smoothstep(-0.12, -0.2, s);
      if (s > -0.2) {
        const cover = smoothstep(stalk + 0.35, stalk - 0.35, Math.abs(t));
        opacity[index] = cover;
        heights[index] = 1.6 * Math.sqrt(Math.max(0, 1 - (t / stalk) ** 2)) + 2;
        veins[index] = 0.75;
      }
    }
    if (s <= 0 || s >= 1) return;

    // Rows of small teeth point towards the tip.
    const sideSign = t < 0 ? -1 : 1;
    const tooth = (s * 31 + (sideSign > 0 ? 0.4 : 0)) % 1;
    const outline = Math.sin(Math.PI * s ** 0.78) ** 0.82 * (1 - 0.32 * smoothstep(0.72, 1, s));
    const wobble = 0.95 + 0.1 * noise(s * 7, sideSign * 3 + 5, 81);
    const half = HALF_WIDTH * outline * wobble * (0.955 + 0.075 * tooth);
    const position = Math.abs(t) / Math.max(half, 0.01);
    const cover = smoothstep(half + 0.25, half - 0.25, Math.abs(t));
    if (cover === 0) return;

    const spread = Math.abs(t) / HALF_WIDTH;
    const course = (s - spread * 0.3 + spread * spread * 0.05) * VEINS + (sideSign > 0 ? 0.28 : 0);
    const toVein = Math.abs(course - Math.round(course)) * (LENGTH / VEINS);
    const veinWidth = 0.62 * (1 - 0.6 * position);
    const sideVein = smoothstep(veinWidth + 0.35, veinWidth * 0.4, toVein) * (1 - 0.65 * position);
    const midrib = smoothstep(1.35 - 0.8 * s, 0.35, Math.abs(t));
    const network = 1 - smoothstep(0.02, 0.1, Math.abs(noise(dx * 0.95, dy * 0.95, 82) - 0.5));

    opacity[index] = Math.max(opacity[index], cover);
    along[index] = s;
    side[index] = position;
    veins[index] = Math.max(midrib, sideVein * 0.75, network * 0.16);
    // Bulging between the veins, curled up at the edge, slightly wavy as a whole.
    const bulge = Math.min(1, toVein / 3.2) ** 0.7 * 1.15 * (1 - 0.5 * position);
    const curl = 5.5 * position ** 3 * (0.4 + noise(s * 4, sideSign + 7, 83));
    heights[index] = bulge + curl + 3 * fractalNoise(dx / 24, dy / 24, 2, 84) - 0.9 * midrib - 0.35 * sideVein - 0.12 * network;
  });

  paintShadow(surface, opacity, { dx: 3.4, dy: 5, softness: 3.4, strength: 0.42 });
  paintShadow(surface, opacity, { dx: 1, dy: 1.6, softness: 0.9, strength: 0.45 });
  paintLit(surface, {
    heights,
    opacity,
    material: LEAF,
    color: (x, y, index) => {
      const patches = fractalNoise(x / 17, y / 17, 4, 85);
      const speckles = noise(x * 1.3, y * 1.3, 86);
      const age = clamp(0.15 + 0.75 * side[index] ** 2 + 1.5 * (patches - 0.45) + 0.3 * along[index] ** 3);
      let color = age < 0.5 ? mixColor(YELLOW, ORANGE, age * 2) : mixColor(ORANGE, BROWN, age * 2 - 1);
      color = mixColor(color, OLIVE, 0.6 * smoothstep(0.6, 0.35, patches) * (1 - side[index]));
      color = mixColor(color, BROWN, 0.85 * smoothstep(0.66, 0.74, fractalNoise(x / 3.4, y / 3.4, 3, 87)));
      color = mixColor(color, BROWN, 0.6 * smoothstep(0.93, 1, side[index]));
      color = mixColor(color, VEIN, veins[index] * 0.72);
      const tone = 0.9 + 0.2 * speckles;
      return [color[0] * tone, color[1] * tone, color[2] * tone];
    },
  });
}
