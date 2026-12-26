import { getSpec, isMilitary, type Caption, type CountrySpec } from '../plate/countries';
import { getRegion } from '../plate/regions';
import type { PlateConfig } from '../plate/types';
import { getBandImage, loadPlateAssets, type PlateImages } from './assets';
import { drawDinMark, drawEuBand, drawGermanFlagBand, drawNorwayBand, drawRightBand, drawUkBand } from './bands';
import { CAPTION_HEIGHT, layoutPlate, type PlateLayout } from './layout';
import { drawMark } from './marks';
import { is3d } from './materials';
import { drawPlateText } from './plateText';
import { drawInspectionSticker, drawRegistrationSeal } from './seals';
import type { CleanMask } from './shade';
import { shadeInWorker } from './shadeInWorker';
import { drawCircle, drawContained, fillRoundedRect } from './shapes';
import { createShine, type Shine } from './shine';
import { createMask, type Color, type Surface } from './surface';
import { drawLabel, layoutText, plateFontSize, plateFontString, drawRun, measureLabel, type Context } from './text';
import { drawYearSticker } from './yearStickers';

const CORNER_RADIUS = 9;

/**
 * Renders a plate to a canvas of its own, at the given number of pixels per
 * millimetre. The preview, the thumbnails and the exported file all come from
 * here, so they always look the same.
 */
export async function renderPlate(config: PlateConfig, scale: number): Promise<HTMLCanvasElement> {
  return (await render(config, scale, false)).image;
}

/** Also returns what is needed to let light move across the plate. */
export async function renderPlateWithShine(config: PlateConfig, scale: number): Promise<{ image: HTMLCanvasElement; shine: Shine }> {
  const { image, layout, images, clean } = await render(config, scale, true);
  return { image, shine: createShine({ image, scale, layout, images, style: config.style, clean }) };
}

async function render(config: PlateConfig, scale: number, findClean: boolean) {
  const images = await loadPlateAssets(config);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const layout = layoutPlate(ctx, config);

  canvas.width = Math.round(layout.width * scale);
  canvas.height = Math.round(layout.height * scale);
  ctx.scale(scale, scale);
  drawPlate(ctx, config, layout, images);

  const { width, height } = canvas;
  const surface: Surface = { width, height, scale, pixels: ctx.getImageData(0, 0, width, height).data };
  const letters = createMask(surface, (mask) => drawPlateText(mask, layout.texts, '#000000'));
  const rim = createMask(surface, (mask) => drawRim(mask, layout));
  const { pixels, clean } = await shadeInWorker({
    surface,
    relief: { letters, rim },
    style: config.style,
    effects: config.effects,
    textColor: parseColor(config.textColor),
    findClean,
  });
  ctx.putImageData(new ImageData(pixels, width, height), 0, 0);
  return { image: canvas, layout, images, clean: clean && toCanvas(clean, width, height) };
}

function toCanvas(pixels: CleanMask, width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d')!.putImageData(new ImageData(pixels, width, height), 0, 0);
  return canvas;
}

function parseColor(hex: string): Color {
  return [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16)) as Color;
}

/** The raised edge around the plate, whether it is printed or not. */
function drawRim(ctx: Context, { outline, inner, border }: PlateLayout) {
  fillRoundedRect(ctx, outline, CORNER_RADIUS, '#000000');
  ctx.globalCompositeOperation = 'destination-out';
  fillRoundedRect(ctx, inner, CORNER_RADIUS - border, '#000000');
}

/** The flat print. */
function drawPlate(ctx: Context, config: PlateConfig, layout: PlateLayout, images: PlateImages) {
  const spec = getSpec(config);
  const { plate, outline, inner, edge, border } = layout;
  const isAcrylic = config.style === 'acrylic';
  const borderColor = isAcrylic ? config.backgroundColor : spec.band === 'uk' ? null : spec.borderColor;

  if (edge > 0) {
    fillRoundedRect(ctx, { x: 0, y: 0, width: layout.width, height: layout.height }, CORNER_RADIUS + edge, '#FFFFFF');
  }
  fillRoundedRect(ctx, plate, CORNER_RADIUS, config.backgroundColor);
  if (borderColor) fillRoundedRect(ctx, outline, CORNER_RADIUS, borderColor);
  fillRoundedRect(ctx, inner, CORNER_RADIUS - border, config.backgroundColor);

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(inner.x, inner.y, inner.width, inner.height, CORNER_RADIUS - border);
  ctx.clip();
  if (spec.band === 'uk' && !isAcrylic) drawInsetBorder(ctx, layout);
  if (spec.stripes) drawStripes(ctx, layout, spec.stripes);
  drawBands(ctx, config, layout, images);
  drawContent(ctx, config, layout, images);
  ctx.restore();
}

/** British plates have a thin line around the letters that leaves out the band. */
function drawInsetBorder(ctx: Context, { band, inner }: PlateLayout) {
  const left = band ? band.x + band.width : inner.x;
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(left + 1, inner.y + 1, inner.x + inner.width - left - 2, inner.height - 2, CORNER_RADIUS - 2);
  ctx.stroke();
}

/** Two lines each along the top and bottom, as wide as the gap between them. */
function drawStripes(ctx: Context, { plate, inner }: PlateLayout, { colors, thickness }: NonNullable<CountrySpec['stripes']>) {
  const bottom = inner.y + inner.height;
  const positions = [inner.y, inner.y + 2 * thickness, bottom - 3 * thickness, bottom - thickness];
  positions.forEach((y, index) => {
    ctx.fillStyle = colors[index % 2];
    ctx.fillRect(plate.x, y, plate.width, thickness);
  });
}

function drawBands(ctx: Context, config: PlateConfig, { band, rightBand }: PlateLayout, images: PlateImages) {
  const imagePath = getBandImage(config);
  const image = imagePath ? images.get(imagePath) : undefined;
  if (band) {
    switch (getSpec(config).band) {
      case 'norway':
        drawNorwayBand(ctx, band, image);
        break;
      case 'uk':
        drawUkBand(ctx, band, { flag: image, code: config.region || 'UK', showFlag: config.ukFlag, electric: config.evStrip });
        break;
      default:
        if (isMilitary(config)) {
          drawGermanFlagBand(ctx, band);
        } else {
          drawEuBand(ctx, band, config.country);
          if (config.country === 'D') drawDinMark(ctx, band);
        }
    }
  }
  if (rightBand) {
    drawRightBand(ctx, rightBand, config.country === 'I' ? 'I' : 'F', {
      code: config.rightBand,
      year: config.bandYear || null,
      arms: image,
      whiteField: image !== undefined && getRegion(config)?.isDark,
    });
  }
}

function drawContent(ctx: Context, config: PlateConfig, layout: PlateLayout, images: PlateImages) {
  const { inner, band, texts, emblems, stickers, dots, marks, yearStickers, season } = layout;
  const color = config.textColor;

  const caption = getSpec(config).caption?.(config);
  if (caption) {
    const left = band ? band.x + band.width : inner.x;
    drawCaption(ctx, caption, (left + inner.x + inner.width) / 2, inner.y + CAPTION_HEIGHT / 2, color, images);
  }

  for (const { inspection, seal, dash, item } of stickers) {
    if (dash) {
      ctx.fillStyle = color;
      ctx.fillRect(dash.x, dash.y, dash.width, dash.height);
    }
    if (inspection && item.inspection) {
      drawInspectionSticker(ctx, inspection.x, inspection.y, inspection.diameter, item.inspection.year, item.inspection.month);
    }
    if (seal && item.seal) {
      drawRegistrationSeal(ctx, seal.x, seal.y, seal.diameter, item.seal, images.get(item.seal.image));
    }
  }

  for (const { box, image: path, caption: label } of emblems) {
    const image = images.get(path);
    if (image) drawContained(ctx, image, label ? { ...box, height: box.height - 9 } : box);
    if (label) {
      drawLabel(ctx, label, box.x + box.width / 2, box.y + box.height - 3, { capHeight: 5, color: '#000000', maxWidth: box.width + 6 });
    }
  }

  for (const { x, y } of dots) drawCircle(ctx, x, y, 5.5, { fill: color });
  for (const { mark, x, y } of marks) drawMark(ctx, mark, x, y, color);
  for (const { sticker, x, y } of yearStickers) drawYearSticker(ctx, sticker, x, y);
  if (!is3d(config.style)) drawPlateText(ctx, texts, color);
  if (season && config.season) drawSeason(ctx, season.x, season.y, config.season, color);
}

/** With pictures at the sides, the text is set in a serif typeface. */
function drawCaption(ctx: Context, { text, left, right }: Caption, x: number, y: number, color: string, images: PlateImages) {
  const style = { capHeight: 12, bold: false, serif: Boolean(left || right) };
  const offset = measureLabel(ctx, text, style) / 2 + 4;
  const size = 17;
  drawLabel(ctx, text, x, y, { ...style, color });
  const pictures: [path: string | undefined, center: number][] = [[left, x - offset - size / 2], [right, x + offset + size / 2]];
  for (const [path, center] of pictures) {
    const image = path && images.get(path);
    if (image) drawContained(ctx, image, { x: center - size / 2, y: y - size / 2, width: size, height: size });
  }
}

/** First and last month in which a seasonal plate is valid. */
function drawSeason(ctx: Context, x: number, y: number, { start, end }: { start: number; end: number }, color: string) {
  const capHeight = 20;
  const size = plateFontSize('EuroPlate', capHeight);
  ctx.save();
  ctx.fillStyle = color;
  ctx.fillRect(x - 13, y - 1.25, 26, 2.5);
  for (const [month, baseline] of [[start, y - 7], [end, y + 7 + capHeight]]) {
    const run = layoutText(ctx, String(month).padStart(2, '0'), 'EuroPlate', size);
    ctx.font = plateFontString('EuroPlate', size);
    drawRun(ctx, run, x - run.width / 2, baseline);
  }
  ctx.restore();
}

