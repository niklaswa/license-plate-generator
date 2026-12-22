import { createRandom, fractalNoise, noise } from '../noise';
import { blur, clamp, mix, mixColor, paintLit, paintShadow, smoothstep, type Color, type Surface } from '../surface';
import { eachPixelAround } from './stamp';

const DUST: Color = [146, 126, 98];
const WET_MUD: Color = [70, 52, 36];
const DRY_MUD: Color = [138, 113, 83];
const MUD = { ambient: 0.5, specular: 0.06, shininess: 14, reflection: 0 };

/** Road grime: a film of dust, thicker towards the bottom, and mud splashes. */
export function paintDirt(surface: Surface, letters: Float32Array) {
  paintDust(surface, letters);
  paintMud(surface);
}

function paintDust(surface: Surface, letters: Float32Array) {
  const { width, height, scale, pixels } = surface;
  const around = blur(surface, letters, 2.2);
  for (let row = 0; row < height; row++) {
    const y = row / scale;
    const low = smoothstep(0.05, 1, row / height);
    for (let column = 0; column < width; column++) {
      const index = row * width + column;
      const x = column / scale;
      const clouds = fractalNoise(x / 55, y / 30, 4, 11);
      const streaks = fractalNoise(x / 2.6, y / 60, 3, 21);
      const grain = noise(x * 1.7, y * 1.7, 31);
      // Dust collects around the raised letters and gets wiped off their tops.
      const corners = around[index] * (1 - letters[index]);
      let amount = 0.08 + 0.75 * low * clouds + 0.5 * corners * (0.4 + low);
      amount += 0.45 * (streaks - 0.5) * (0.3 + low);
      amount *= (0.7 + 0.6 * grain) * (1 - 0.35 * letters[index]);
      amount = clamp(amount, 0, 0.88);
      const pixel = index * 4;
      const shade = 0.82 + 0.36 * clouds;
      for (let channel = 0; channel < 3; channel++) {
        pixels[pixel + channel] = mix(pixels[pixel + channel], DUST[channel] * shade, amount);
      }
    }
  }
}

function paintMud(surface: Surface) {
  const { width, height, scale } = surface;
  const plateWidth = width / scale;
  const plateHeight = height / scale;
  const random = createRandom(7);
  const heights = new Float32Array(width * height);

  const splash = (x: number, y: number, radius: number, stretch: number, angle: number) => {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const seed = Math.floor(random() * 1000);
    eachPixelAround(surface, x, y, radius * 1.7 * stretch, (index, dx, dy) => {
      const along = (dx * cos + dy * sin) / stretch;
      const across = -dx * sin + dy * cos;
      const direction = Math.atan2(across, along);
      const edge = radius * (0.72 + 0.6 * noise(3 + 2.2 * Math.cos(direction), 3 + 2.2 * Math.sin(direction), seed));
      const distance = Math.hypot(along, across) / edge;
      if (distance < 1) heights[index] = Math.max(heights[index], Math.min(1.6, 0.35 + radius * 0.28) * (1 - distance ** 3));
    });
  };

  // Wheels throw mud up from below, so a few clusters fan out upwards.
  const clusters = [0.13, 0.38, 0.63, 0.9].map((position) => ({
    x: plateWidth * (position + (random() - 0.5) * 0.1),
    y: plateHeight * (0.85 + random() * 0.25),
  }));
  for (const { x, y } of clusters) {
    for (let i = 0; i < 85; i++) {
      const angle = -Math.PI * random();
      const distance = 78 * random() ** 1.5;
      const radius = 0.25 + 4.6 * random() ** 6 + 0.9 * random() ** 3;
      splash(x + Math.cos(angle) * distance * 1.3, y + Math.sin(angle) * distance, radius, 1 + random() * 0.8, angle);
    }
  }
  for (let i = 0; i < 160; i++) splash(random() * plateWidth, plateHeight * random() ** 0.6, 0.2 + 0.7 * random() ** 3, 1, 0);
  // Caked mud along the lower edge.
  for (let row = Math.floor(height * 0.72); row < height; row++) {
    for (let column = 0; column < width; column++) {
      const x = column / scale;
      const y = row / scale;
      const edge = plateHeight - 1 - 15 * fractalNoise(x / 24, 0, 4, 41) ** 1.6 - 3 * noise(x / 2.5, y / 2.5, 43);
      const depth = y - edge;
      if (depth > 0) heights[row * width + column] = Math.max(heights[row * width + column], Math.min(1.5, 0.3 + depth * 0.25));
    }
  }

  const opacity = heights.map((value) => smoothstep(0, 0.28, value));
  const rough = blur(surface, heights, 0.35);
  for (let index = 0; index < rough.length; index++) {
    if (opacity[index] === 0) continue;
    const x = (index % width) / scale;
    const y = Math.floor(index / width) / scale;
    rough[index] += 0.55 * fractalNoise(x * 1.1, y * 1.1, 3, 51) * opacity[index];
  }
  paintShadow(surface, opacity, { dx: 0.5, dy: 0.8, softness: 0.5, strength: 0.35 });
  paintLit(surface, {
    heights: rough,
    opacity: opacity.map((value) => value * 0.96),
    material: MUD,
    color: (x, y, index) => {
      // Thin edges dry first and turn lighter.
      const dryness = clamp(1.15 - heights[index] * 0.75 + (fractalNoise(x / 6, y / 6, 3, 61) - 0.5) * 1.1);
      return mixColor(WET_MUD, DRY_MUD, dryness);
    },
  });
}
