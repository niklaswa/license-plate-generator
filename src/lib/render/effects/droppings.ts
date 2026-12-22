import { createRandom, fractalNoise, noise } from '../noise';
import { blur, clamp, mixColor, paintLit, paintShadow, smoothstep, type Color, type Surface } from '../surface';
import { eachPixelAround } from './stamp';

const WHITE: Color = [240, 239, 230];
const GREY: Color = [186, 184, 168];
const DARK: Color = [66, 66, 44];
const PASTE = { ambient: 0.6, exposure: 0.95, specular: 0.22, shininess: 28, reflection: 0.03 };

/** A bird was here. */
export function paintDroppings(surface: Surface) {
  const { width, height, scale } = surface;
  const random = createRandom(151);
  const heights = new Float32Array(width * height);
  const dark = new Float32Array(width * height);
  const centerX = (width / scale) * 0.6;
  const centerY = (height / scale) * 0.24;

  const blob = (x: number, y: number, radius: number, thickness: number) => {
    const seed = Math.floor(random() * 1000);
    eachPixelAround(surface, x, y, radius * 1.5, (index, dx, dy) => {
      const angle = Math.atan2(dy, dx);
      const edge = radius * (0.72 + 0.56 * noise(4 + 1.5 * Math.cos(angle), 4 + 1.5 * Math.sin(angle), seed));
      const distance = Math.hypot(dx, dy) / edge;
      if (distance < 1) heights[index] = Math.max(heights[index], thickness * (1 - distance ** 4));
    });
  };

  blob(centerX, centerY, 14, 1.1);
  blob(centerX + 9, centerY + 5, 9, 1);
  blob(centerX - 8, centerY + 6, 8, 0.9);
  // Runs down the plate, thinner on the way and with a drop at the end.
  for (const [offset, length, thickness] of [[-8, 34, 2.1], [1, 58, 2.9], [8, 24, 1.9], [13, 40, 1.4]]) {
    for (let step = 0; step <= length; step += 0.4) {
      const progress = step / length;
      const sway = 0.7 * Math.sin(step / 14 + offset);
      const radius = thickness * (1.25 - 0.75 * progress) * (0.85 + 0.3 * noise(step / 5, offset + 20, 155));
      eachPixelAround(surface, centerX + offset + sway, centerY + 5 + step, radius, (index, dx, dy) => {
        const distance = Math.hypot(dx, dy) / radius;
        if (distance < 1) heights[index] = Math.max(heights[index], (1 - 0.35 * progress) * Math.sqrt(1 - distance * distance));
      });
    }
    blob(centerX + offset + 0.7 * Math.sin(length / 14 + offset), centerY + 5 + length, thickness * 0.85, 1.1);
  }
  for (let i = 0; i < 46; i++) {
    const angle = random() * Math.PI * 2;
    const distance = 13 + 30 * random() ** 1.7;
    blob(centerX + Math.cos(angle) * distance, centerY + Math.sin(angle) * distance * 0.8, 0.35 + 1.7 * random() ** 3, 0.9);
  }

  for (const [x, y, radius] of [[centerX - 1, centerY + 1, 7.5], [centerX + 7, centerY + 5, 3.4], [centerX - 7, centerY + 8, 2.6]]) {
    eachPixelAround(surface, x, y, radius * 1.6, (index, dx, dy) => {
      const wobble = fractalNoise((x + dx) / 2.6, (y + dy) / 2.6, 3, 152) - 0.5;
      dark[index] = Math.max(dark[index], smoothstep(1.05, 0.45, Math.hypot(dx, dy) / radius + wobble * 1.3));
    });
  }

  const opacity = heights.map((value) => smoothstep(0, 0.5, value));
  const surfaceHeights = blur(surface, heights, 1.1);
  for (let index = 0; index < surfaceHeights.length; index++) {
    if (opacity[index] === 0) continue;
    const x = (index % width) / scale;
    const y = Math.floor(index / width) / scale;
    surfaceHeights[index] += (0.7 * noise(x / 6, y / 6, 153) + 0.12 * noise(x * 1.1, y * 1.1, 156) + 0.6 * dark[index]) * opacity[index];
  }
  paintShadow(surface, opacity, { dx: 0.9, dy: 1.4, softness: 0.9, strength: 0.38 });
  paintLit(surface, {
    heights: surfaceHeights,
    opacity,
    material: PASTE,
    color: (x, y, index) => {
      const thin = clamp(1.2 - heights[index]) * 0.6 + 0.5 * (fractalNoise(x / 4, y / 4, 3, 154) - 0.35);
      return mixColor(mixColor(WHITE, GREY, clamp(thin)), DARK, dark[index] * 0.93);
    },
  });
}
