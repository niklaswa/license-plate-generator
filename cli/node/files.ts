import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas';
import type * as browser from '../../src/lib/render/files';

/** The build puts fonts and images next to the bundle. */
const resolveAsset = (path: string) => fileURLToPath(new URL(`.${path}`, import.meta.url));

/** The same names as in globals.css. */
const FONTS = {
  EuroPlate: ['EuroPlate.ttf'],
  'Alte DIN 1451': ['AlteDIN1451.ttf'],
  Tratex: ['Tratex.ttf'],
  UKNumberPlate: ['UKNumberPlate.ttf'],
  MyriadPro: ['MyriadProSemiboldCondensed.ttf'],
  'Google Sans': ['GoogleSans-Regular.woff2', 'GoogleSans-Bold.woff2'],
};

function registerFonts() {
  const register = (family: string, files: string[]) => {
    for (const file of files) {
      if (!GlobalFonts.registerFromPath(resolveAsset(`/fonts/${file}`), family)) throw new Error(`Could not load the font ${file}`);
    }
  };
  for (const [family, files] of Object.entries(FONTS)) register(family, files);
  // Small print is set in Arial, which most servers don't have.
  if (!GlobalFonts.has('Arial') && !GlobalFonts.has('Helvetica')) register('Arial', FONTS['Google Sans']);
}

let registered = false;

export const loadFont: typeof browser.loadFont = async () => {
  if (!registered) registerFonts();
  registered = true;
};

export const loadSvg: typeof browser.loadSvg = async (path, size) => {
  const svg = await readFile(resolveAsset(path), 'utf8');
  const root = svg.match(/<svg\b[^>]*>/)?.[0];
  if (!root) throw new Error(`${path} is not an SVG`);

  const attribute = (name: string) => root.match(new RegExp(`\\s${name}\\s*=\\s*["']([^"']*)["']`))?.[1];
  const viewBox = attribute('viewBox') ?? `0 0 ${parseFloat(attribute('width')!)} ${parseFloat(attribute('height')!)}`;
  const [, , width, height] = viewBox.trim().split(/[\s,]+/).map(Number);
  const scale = size / Math.max(width, height);
  const canvas = createCanvas(Math.round(width * scale), Math.round(height * scale));
  const sizedRoot = root
    .replace(/\s(width|height|viewBox)\s*=\s*(["'])[^"']*\2/g, '')
    .replace('<svg', `<svg width="${canvas.width}" height="${canvas.height}" viewBox="${viewBox}"`);

  const image = await loadImage(Buffer.from(svg.replace(root, () => sizedRoot)));
  canvas.getContext('2d').drawImage(image, 0, 0);
  // Not the same class as in the browser, but everything we use of it is there.
  return canvas as unknown as HTMLCanvasElement;
};
