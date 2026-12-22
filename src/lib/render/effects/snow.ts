import { createRandom, fractalNoise, noise } from '../noise';
import { blur, mixColor, paintLit, paintShadow, sample, smoothstep, type Color, type Surface } from '../surface';
import { eachPixelAround } from './stamp';

const SUNLIT: Color = [252, 253, 255];
const SHADED: Color = [205, 218, 238];
const SNOW = { ambient: 0.68, exposure: 0.96, specular: 0.03, shininess: 8, reflection: 0 };

/** Snow on the upper edge and on every ledge the letters offer. */
export function paintSnow(surface: Surface, letters: Float32Array) {
  const { width, height, scale } = surface;
  const plateHeight = height / scale;
  const heights = new Float32Array(width * height);

  for (let row = 0; row < height; row++) {
    const y = row / scale;
    for (let column = 0; column < width; column++) {
      const x = column / scale;
      const index = row * width + column;
      const edge = plateHeight * (0.02 + 0.44 * fractalNoise(x / 60, 0.5, 2, 71)) + 3 * noise(x / 9, y / 9, 72);
      const pile = 7 * Math.sqrt(smoothstep(edge, edge - 16, y));
      // Letters stick out, so snow stays on their upper edges.
      const ledge = letters[index] * (1 - sample(surface, letters, column, row - 5.5 * scale * noise(x / 9, 3, 73)));
      const low = smoothstep(0.55, 1, y / plateHeight);
      const drift = smoothstep(0.62, 0.8, fractalNoise((x + 0.8 * y) / 25, (y - 0.35 * x) / 17, 3, 74) + 0.2 * low);
      heights[index] = Math.max(pile, 2.6 * ledge * (0.4 + 0.6 * noise(x / 14, 9, 78)), 2.8 * drift);
    }
  }

  const random = createRandom(75);
  for (let i = 0; i < 900; i++) {
    const radius = 0.25 + 1.5 * random() ** 5;
    eachPixelAround(surface, (random() * width) / scale, random() * plateHeight, radius, (index, dx, dy) => {
      const distance = Math.hypot(dx, dy) / radius;
      if (distance < 1) heights[index] = Math.max(heights[index], radius * 0.9 * Math.sqrt(1 - distance * distance));
    });
  }

  const soft = blur(surface, heights, 0.9);
  const opacity = soft.map((value) => smoothstep(0.08, 0.9, value));
  const lumpy = blur(surface, heights, 2.4);
  for (let index = 0; index < lumpy.length; index++) {
    if (opacity[index] === 0) continue;
    const x = (index % width) / scale;
    const y = Math.floor(index / width) / scale;
    lumpy[index] += (1.9 * noise(x / 11, y / 11, 76) + 0.45 * noise(x / 3, y / 3, 79) + 0.1 * noise(x * 1.8, y * 1.8, 77)) * opacity[index];
  }

  paintShadow(surface, opacity, { dx: 1.2, dy: 2.4, softness: 1.6, strength: 0.42 });
  paintLit(surface, {
    heights: lumpy,
    opacity,
    material: SNOW,
    // Hollows only see the sky and turn blue.
    color: (x, y, index) => mixColor(SHADED, SUNLIT, 0.45 * noise(x / 11, y / 11, 76) + 0.65 * smoothstep(0.2, 2.2, soft[index])),
  });
}
