import { createRandom, fractalNoise, noise } from '../noise';
import { blur, createMask, mix, paintLit, smoothstep, type Color, type Surface } from '../surface';
import { eachPixelAround } from './stamp';

const METAL: Color = [168, 171, 175];
const RUST: Color = [134, 74, 38];
const BARE_METAL = { ambient: 0.4, specular: 0.5, shininess: 24, reflection: 0.12 };

/** Years of car parks: faded print, scratches and stone chips. */
export function paintScratches(surface: Surface) {
  fade(surface);
  const { width, height, scale } = surface;
  const plateWidth = width / scale;
  const plateHeight = height / scale;

  const random = createRandom(171);
  const lines = createMask(surface, (ctx) => {
    ctx.lineCap = 'round';
    const scratch = (x: number, y: number, length: number, angle: number, lineWidth: number, alpha: number) => {
      const bend = (random() - 0.5) * length * 0.12;
      ctx.strokeStyle = `rgba(0,0,0,${alpha})`;
      ctx.lineWidth = lineWidth;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + (Math.cos(angle) * length) / 2, y + (Math.sin(angle) * length) / 2 + bend, x + Math.cos(angle) * length, y + Math.sin(angle) * length);
      ctx.stroke();
    };
    for (let i = 0; i < 150; i++) {
      scratch(random() * plateWidth, random() * plateHeight, 6 + 40 * random() ** 2, (random() - 0.5) * 0.9, 0.12 + 0.16 * random(), 0.25 + 0.4 * random());
    }
    // A few deep ones run in parallel, as if the plate had scraped along a wall.
    for (const [left, top, length, angle] of [[0.16, 0.3, 120, 0.1], [0.6, 0.72, 140, -0.07], [0.78, 0.18, 70, 0.3]]) {
      for (let i = 0; i < 7; i++) {
        scratch(plateWidth * left + random() * 22, plateHeight * top + i * 1.5 + random(), length * (0.4 + 0.6 * random()), angle, 0.2 + 0.65 * random() ** 2, 0.7 + 0.3 * random());
      }
    }
  });
  // Skip along the way, a scratch is never even.
  for (let index = 0; index < lines.length; index++) {
    if (lines[index] > 0) lines[index] *= 0.45 + 0.75 * noise((index % width) / scale / 1.3, Math.floor(index / width) / scale / 1.3, 172);
  }

  const chips = new Float32Array(width * height);
  for (let i = 0; i < 70; i++) {
    const radius = 0.3 + 2.1 * random() ** 4;
    const seed = 300 + i;
    eachPixelAround(surface, random() * plateWidth, random() * plateHeight, radius * 1.6, (index, dx, dy) => {
      const angle = Math.atan2(dy, dx);
      const edge = radius * (0.55 + 0.95 * noise(3 + 1.7 * Math.cos(angle), 3 + 1.7 * Math.sin(angle), seed));
      chips[index] = Math.max(chips[index], smoothstep(1, 0.75, Math.hypot(dx, dy) / edge));
    });
  }

  const opacity = lines.map((value, index) => Math.min(1, Math.max(value, chips[index])));
  const heights = blur(surface, opacity, 0.3).map((value) => -0.45 * value);
  paintLit(surface, {
    heights,
    opacity,
    material: BARE_METAL,
    color: (x, y, index) => {
      const rust = chips[index] * smoothstep(0.42, 0.62, fractalNoise(x * 0.7, y * 0.7, 3, 173));
      return [mix(METAL[0], RUST[0], rust), mix(METAL[1], RUST[1], rust), mix(METAL[2], RUST[2], rust)];
    },
  });
}

/** Sun and brushes take the contrast out of the print. */
function fade({ width, height, scale, pixels }: Surface) {
  for (let index = 0; index < width * height; index++) {
    const x = (index % width) / scale;
    const y = Math.floor(index / width) / scale;
    const worn = 0.05 + 0.17 * fractalNoise(x / 30, y / 22, 4, 174);
    const pixel = index * 4;
    pixels[pixel] = mix(pixels[pixel], 206, worn);
    pixels[pixel + 1] = mix(pixels[pixel + 1], 201, worn);
    pixels[pixel + 2] = mix(pixels[pixel + 2], 188, worn);
  }
}
