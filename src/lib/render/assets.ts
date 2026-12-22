import { COUNTRIES, getPlateFont } from '../plate/countries';
import type { PlateConfig } from '../plate/types';
import { loadFont, loadSvg } from './files';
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
    loadFont(plateFontString(getPlateFont(config), 100)),
    config.country === 'D' ? loadFont(`bold 72px ${INSPECTION_FONT}`) : null,
  ]);
  return new Map(entries);
}

function loadImage(path: string): Promise<HTMLCanvasElement> {
  let image = images.get(path);
  if (!image) {
    image = loadSvg(path, IMAGE_SIZE);
    image.catch(() => images.delete(path)); // allow another try
    images.set(path, image);
  }
  return image;
}
