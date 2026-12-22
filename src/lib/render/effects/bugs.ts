import { createRandom, fractalNoise, noise } from '../noise';
import { blur, createMask, mixColor, paintLit, paintShadow, smoothstep, type Color, type Surface } from '../surface';
import { eachPixelAround } from './stamp';

const SLIME: Color = [205, 190, 120];
const GREEN: Color = [158, 160, 96];
const BLOOD: Color = [112, 36, 22];
const SHELL: Color = [36, 27, 22];
const WET = { ambient: 0.55, specular: 0.4, shininess: 30, reflection: 0.05 };

/** What a summer night on the motorway leaves behind. */
export function paintBugs(surface: Surface) {
  const { width, height, scale } = surface;
  const plateWidth = width / scale;
  const plateHeight = height / scale;
  const random = createRandom(97);
  const size = width * height;
  const slime = new Float32Array(size);
  const core = new Float32Array(size);
  const tint = new Float32Array(size);
  const bodies: { x: number; y: number; radius: number; angle: number }[] = [];

  const count = Math.round(plateWidth / 28);
  for (let i = 0; i < count; i++) {
    const x = ((i + 0.15 + 0.7 * random()) / count) * plateWidth;
    const y = plateHeight * (0.1 + 0.8 * random());
    const radius = 1.2 + 5 * random() ** 2.2;
    const smear = random() * Math.PI * 2;
    const seed = 200 + i * 7;
    const color = random();
    const angle = random() * Math.PI;
    if (radius > 2.6) bodies.push({ x, y, radius, angle });
    eachPixelAround(surface, x, y, radius * 2.6, (index, dx, dy) => {
      const distance = Math.hypot(dx, dy) / radius;
      const direction = Math.atan2(dy, dx);
      const cx = Math.cos(direction);
      const cy = Math.sin(direction);
      // A ragged puddle, wiped to one side by the wind, with spray around it.
      const wiped = 0.55 * Math.max(0, Math.cos(direction - smear)) ** 3;
      const ragged = 0.55 + 0.65 * noise(20 + cx * 1.6, 20 + cy * 1.6, seed) + 0.3 * noise(cx * 6, cy * 6 + 9, seed + 1) + wiped;
      const texture = fractalNoise((x + dx) * 0.7, (y + dy) * 0.7, 4, seed + 2);
      const puddle = smoothstep(ragged, ragged * 0.72, distance + (texture - 0.5) * 0.7);
      const amount = puddle * (0.35 + 0.85 * texture + 0.25 * smoothstep(ragged * 0.5, ragged * 0.85, distance));
      const drops = smoothstep(0.76, 0.82, noise(dx * 1.5 + 50, dy * 1.5 + 50, seed + 3)) * smoothstep(1.9 + wiped, 0.9, distance);
      const value = Math.max(amount, drops * 0.8);
      if (value > slime[index]) {
        slime[index] = value;
        tint[index] = color;
      }
      core[index] = Math.max(core[index], 0.95 * smoothstep(0.5, 0.15, distance + (texture - 0.5) * 1.7));
    });
  }

  const heights = blur(surface, slime, 0.4);
  for (let index = 0; index < size; index++) heights[index] = heights[index] * 0.9 + core[index] * 0.6;
  const opacity = slime.map((value, index) => Math.min(0.94, value * 0.72 + core[index] * 0.4));
  paintShadow(surface, opacity, { dx: 0.3, dy: 0.5, softness: 0.5, strength: 0.25 });
  paintLit(surface, {
    heights,
    opacity,
    material: WET,
    color: (x, y, index) => {
      const base = mixColor(SLIME, GREEN, smoothstep(0.35, 0.8, tint[index]));
      const inner = mixColor(BLOOD, SHELL, smoothstep(0.35, 0.65, fractalNoise(x * 0.8, y * 0.8, 3, 98)));
      return mixColor(base, inner, core[index] * 0.92);
    },
  });
  paintRemains(surface, bodies);
}

/** Legs and bits of wing around the larger spots. */
function paintRemains(surface: Surface, bodies: { x: number; y: number; radius: number; angle: number }[]) {
  const random = createRandom(131);
  const wings = createMask(surface, (ctx) => {
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    for (const { x, y, radius, angle } of bodies) {
      for (const turn of [0.5, -0.6]) {
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(angle + turn) * radius * 0.85, y + Math.sin(angle + turn) * radius * 0.85, radius * 0.85, radius * 0.27, angle + turn, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
  const legs = createMask(surface, (ctx) => {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const { x, y, radius, angle } of bodies) {
      ctx.lineWidth = 0.28 + radius * 0.03;
      ctx.beginPath();
      ctx.ellipse(x, y, radius * 0.42, radius * 0.17, angle, 0, Math.PI * 2);
      ctx.fill();
      for (let leg = 0; leg < 5; leg++) {
        const direction = angle + (leg / 5) * Math.PI * 2 + random();
        const knee = radius * (0.45 + 0.3 * random());
        const bend = direction + (random() - 0.5) * 2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(direction) * knee, y + Math.sin(direction) * knee);
        ctx.lineTo(x + Math.cos(direction) * knee + Math.cos(bend) * knee * 0.7, y + Math.sin(direction) * knee + Math.sin(bend) * knee * 0.7);
        ctx.stroke();
      }
    }
  });
  paintLit(surface, { heights: wings, opacity: wings, material: WET, color: () => [120, 112, 100] });
  paintShadow(surface, legs, { dx: 0.3, dy: 0.5, softness: 0.3, strength: 0.3 });
  paintLit(surface, { heights: blur(surface, legs, 0.4), opacity: legs, material: WET, color: () => SHELL });
}
