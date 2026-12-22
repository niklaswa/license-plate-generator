import type { Surface } from '../surface';

/** Calls back for every pixel near a point, with its distance from it in mm. */
export function eachPixelAround(
  surface: Surface,
  x: number,
  y: number,
  radius: number,
  callback: (index: number, dx: number, dy: number) => void,
) {
  const { width, height, scale } = surface;
  const left = Math.max(0, Math.floor((x - radius) * scale));
  const right = Math.min(width - 1, Math.ceil((x + radius) * scale));
  const top = Math.max(0, Math.floor((y - radius) * scale));
  const bottom = Math.min(height - 1, Math.ceil((y + radius) * scale));
  for (let row = top; row <= bottom; row++) {
    for (let column = left; column <= right; column++) {
      callback(row * width + column, (column + 0.5) / scale - x, (row + 0.5) / scale - y);
    }
  }
}
