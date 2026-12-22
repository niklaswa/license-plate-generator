import { COUNTRIES } from '../plate/countries';
import type { PlateConfig } from '../plate/types';
import { plateFontString } from './text';

export type PlateImages = ReadonlyMap<string, HTMLCanvasElement>;

/** Longest side of the drawn coats of arms in pixels. */
const IMAGE_SIZE = 256;

export const FLAGS = { norway: '/flags/no.svg', uk: '/flags/uk.svg' };
export const INSPECTION_FONT = '"Google Sans", sans-serif';

const images = new Map<string, Promise<HTMLCanvasElement>>();

/** Loads all fonts and images the plate needs. Everything is cached. */
export async function loadPlateAssets(config: PlateConfig): Promise<PlateImages> {
  const spec = COUNTRIES[config.country];
  const paths = spec.rows(config).flat().flatMap((item) => {
    if (item.kind === 'emblem') return [item.image];
    if (item.kind === 'seals' && item.seal) return [item.seal.image];
    return [];
  });
  if (spec.band === 'norway') paths.push(FLAGS.norway);
  if (spec.band === 'uk' && config.ukFlag) paths.push(FLAGS.uk);

  const [entries] = await Promise.all([
    Promise.all(paths.map(async (path) => [path, await loadImage(path)] as const)),
    document.fonts.load(plateFontString(spec.font, 100)),
    config.country === 'D' ? document.fonts.load(`bold 72px ${INSPECTION_FONT}`) : null,
  ]);
  return new Map(entries);
}

function loadImage(path: string): Promise<HTMLCanvasElement> {
  let image = images.get(path);
  if (!image) {
    image = loadSvg(path);
    image.catch(() => images.delete(path)); // allow another try
    images.set(path, image);
  }
  return image;
}

/**
 * Many of the coats of arms have no width and height, and Firefox refuses to
 * draw such SVGs to a canvas. So give every file an explicit size first.
 * Some are so detailed that drawing them takes a second, so that happens once.
 */
async function loadSvg(path: string): Promise<HTMLCanvasElement> {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Could not load ${path}: ${response.status}`);
  const svg = new DOMParser().parseFromString(await response.text(), 'image/svg+xml').documentElement;

  if (!svg.hasAttribute('viewBox')) {
    svg.setAttribute('viewBox', `0 0 ${parseFloat(svg.getAttribute('width')!)} ${parseFloat(svg.getAttribute('height')!)}`);
  }
  const [, , width, height] = svg.getAttribute('viewBox')!.trim().split(/[\s,]+/).map(Number);
  const scale = IMAGE_SIZE / Math.max(width, height);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  svg.setAttribute('width', String(canvas.width));
  svg.setAttribute('height', String(canvas.height));

  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' }));
  const image = new Image();
  image.src = url;
  try {
    await image.decode();
    canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
  } finally {
    URL.revokeObjectURL(url);
  }
  return canvas;
}
