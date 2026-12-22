import { createRandom, noise } from '../noise';
import { clamp, smoothstep, type Surface } from '../surface';
import { eachPixelAround } from './stamp';

interface Drop {
  x: number;
  y: number;
  radius: number;
  /** Larger drops sag. */
  sag: number;
  seed: number;
}

/** Drops that act as small lenses: they bend the print and catch the light. */
export function paintRain(surface: Surface) {
  const drops = placeDrops(surface.width / surface.scale, surface.height / surface.scale);
  const original = surface.pixels.slice();
  for (const drop of drops) paintDropShadow(surface, drop);
  for (const drop of drops) paintDrop(surface, original, drop);
}

function placeDrops(width: number, height: number): Drop[] {
  const random = createRandom(23);
  const drops: Drop[] = [];
  const add = (x: number, y: number, radius: number) => {
    const isFree = drops.every((other) => Math.hypot(other.x - x, other.y - y) > (other.radius + radius) * 1.12);
    if (isFree) drops.push({ x, y, radius, sag: clamp((radius - 1.6) * 0.09, 0, 0.32), seed: Math.floor(random() * 1000) });
  };
  const area = (width * height) / 1000;
  for (let i = 0; i < area * 0.55; i++) add(random() * width, random() * height, 2.4 + 2.6 * random() ** 1.6);
  // Some have run down and left a trail of small beads.
  for (let i = 0; i < width / 60; i++) {
    const x = random() * width;
    const end = height * (0.35 + 0.6 * random());
    add(x, end, 2.8 + random());
    for (let y = end - 6; y > 2; y -= 2.5 + random() * 5) add(x + Math.sin(y / 9) * 1.1, y, 0.35 + random() * 0.6);
  }
  for (let i = 0; i < area * 3; i++) add(random() * width, random() * height, 0.9 + 1.2 * random());
  for (let i = 0; i < area * 16; i++) add(random() * width, random() * height, 0.25 + 0.55 * random() ** 2);
  return drops;
}

/** Position inside the drop: 0 in the middle, 1 at the edge. */
function locate({ radius, sag, seed }: Drop, dx: number, dy: number) {
  const narrow = 1 + sag * (0.55 - dy / radius) * 0.5;
  const px = (dx * narrow) / radius;
  const py = dy / (radius * (1 + sag * 0.5));
  const angle = Math.atan2(py, px);
  const edge = 0.93 + 0.14 * noise(2 + 1.1 * Math.cos(angle), 2 + 1.1 * Math.sin(angle), seed);
  return { px: px / edge, py: py / edge, distance: Math.hypot(px, py) / edge };
}

function paintDropShadow(surface: Surface, drop: Drop) {
  const offset = drop.radius * 0.24;
  eachPixelAround(surface, drop.x + offset * 0.7, drop.y + offset, drop.radius * 1.6, (index, dx, dy) => {
    const { distance } = locate(drop, dx, dy);
    const shadow = 0.34 * smoothstep(1.28, 0.8, distance);
    const pixel = index * 4;
    for (let channel = 0; channel < 3; channel++) surface.pixels[pixel + channel] *= 1 - shadow;
  });
}

function paintDrop(surface: Surface, original: Uint8ClampedArray, drop: Drop) {
  const { width, height, scale, pixels } = surface;
  const { radius } = drop;
  const softEdge = 1.2 / (radius * scale);
  eachPixelAround(surface, drop.x, drop.y, radius * 1.5, (index, dx, dy) => {
    const { px, py, distance } = locate(drop, dx, dy);
    const cover = smoothstep(1 + softEdge, 1 - softEdge, distance);
    const pixel = index * 4;
    if (cover === 0 || pixels[pixel + 3] === 0) return;

    // The steeper the surface, the further light is bent towards the middle.
    const bend = -0.85 * radius * distance * distance;
    const sourceX = clamp(Math.round((drop.x + dx + px * bend) * scale), 0, width - 1);
    const sourceY = clamp(Math.round((drop.y + dy + py * bend) * scale), 0, height - 1);
    const source = (sourceY * width + sourceX) * 4;

    // Dark where the light enters, bright where the lens focuses it.
    const towardsLight = -(px * 0.57 + py * 0.82);
    const rim = smoothstep(0.62, 1, distance);
    let light = 0.95 - 0.3 * towardsLight * distance;
    light -= rim * (0.2 + 0.32 * Math.max(0, towardsLight));
    const glow = 38 * smoothstep(0.1, 0.8, -towardsLight) * smoothstep(1, 0.7, distance);

    const highlight = Math.exp(-((px + 0.36) ** 2 * 34 + (py + 0.46) ** 2 * 60)) * 1.25;
    const secondary = Math.exp(-((px - 0.38) ** 2 * 26 + (py - 0.55) ** 2 * 60)) * 0.4;
    const shine = clamp(highlight + secondary);
    for (let channel = 0; channel < 3; channel++) {
      const seen = original[source + channel] * light + glow;
      const value = seen + (255 - Math.min(255, seen)) * shine;
      pixels[pixel + channel] += (value - pixels[pixel + channel]) * cover;
    }
  });
}
