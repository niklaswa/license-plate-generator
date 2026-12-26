import { HAIR_SPACE, THIN_SPACE, type PlateFont } from '../plate/countries';

export type Context = CanvasRenderingContext2D;

interface FontInfo {
  /** Height of a capital letter relative to the font size. */
  capHeight: number;
  /** Extra space between characters in mm. */
  spacing: number;
}

/** The files behind these names are declared in globals.css. */
export const PLATE_FONTS: Record<PlateFont, FontInfo> = {
  EuroPlate: { capHeight: 0.714, spacing: 2 },
  'Alte DIN 1451': { capHeight: 0.711, spacing: 2 },
  Tratex: { capHeight: 0.8, spacing: 0 },
  UKNumberPlate: { capHeight: 0.684, spacing: 2 },
  MyriadPro: { capHeight: 0.674, spacing: 4 },
};

/** Font for small print such as the country code. */
const LABEL_FONT = 'Arial, Helvetica, sans-serif';
const LABEL_CAP_HEIGHT = 0.716;
/** Arial is the only one of these that is certain to exist on a server. */
const SERIF_FONT = '"Times New Roman", Arial, serif';

/** The plate fonts have no glyphs for these, so give them a width in em. */
const SPACE_WIDTHS: Record<string, number> = { [THIN_SPACE]: 0.2, [HAIR_SPACE]: 0.1 };

export interface TextRun {
  glyphs: { char: string; x: number; scaleY: number }[];
  width: number;
}

export function plateFontSize(font: PlateFont, capHeight: number): number {
  return capHeight / PLATE_FONTS[font].capHeight;
}

/** Some of the fonts have no umlauts, EuroPlate does. */
export function plateFontString(font: PlateFont, size: number): string {
  return `${size}px "${font}", "EuroPlate", sans-serif`;
}

/**
 * Positions every character. Canvas letter spacing isn't available in all
 * browsers yet, so glyphs are placed one by one.
 */
export function layoutText(ctx: Context, value: string, font: PlateFont, size: number): TextRun {
  ctx.font = plateFontString(font, size);
  const { spacing } = PLATE_FONTS[font];
  const capHeight = size * PLATE_FONTS[font].capHeight;
  const glyphs: TextRun['glyphs'] = [];
  let x = 0;
  for (const char of value) {
    const space = SPACE_WIDTHS[char];
    if (space !== undefined) {
      x += space * size;
      continue;
    }
    const { width, actualBoundingBoxAscent: ascent } = ctx.measureText(char);
    // On real plates, the dots of an umlaut are within the height of the letters.
    glyphs.push({ char, x, scaleY: ascent > capHeight * 1.1 ? capHeight / ascent : 1 });
    x += width + spacing;
  }
  return { glyphs, width: Math.max(0, x - spacing) };
}

export function drawRun(ctx: Context, run: TextRun, dx = 0, dy = 0) {
  for (const { char, x, scaleY } of run.glyphs) {
    ctx.save();
    ctx.translate(x + dx, dy);
    ctx.scale(1, scaleY);
    ctx.fillText(char, 0, 0);
    ctx.restore();
  }
}

interface LabelOptions {
  capHeight: number;
  color: string;
  maxWidth?: number;
  bold?: boolean;
  serif?: boolean;
  /** Width of an outline in the current stroke colour. */
  outline?: number;
}

function labelFont({ capHeight, bold = true, serif = false }: Omit<LabelOptions, 'color'>): string {
  return `${bold ? 'bold ' : ''}${capHeight / LABEL_CAP_HEIGHT}px ${serif ? SERIF_FONT : LABEL_FONT}`;
}

export function measureLabel(ctx: Context, value: string, options: Omit<LabelOptions, 'color'>): number {
  ctx.save();
  ctx.font = labelFont(options);
  const { width } = ctx.measureText(value);
  ctx.restore();
  return width;
}

/** Small print, centred on a point and squeezed if it gets too wide. */
export function drawLabel(ctx: Context, value: string, x: number, y: number, options: LabelOptions) {
  const { capHeight, color, maxWidth = Infinity, outline } = options;
  ctx.save();
  ctx.font = labelFont(options);
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.translate(x, y + capHeight / 2);
  const { width } = ctx.measureText(value);
  if (width > maxWidth) ctx.scale(maxWidth / width, 1);
  if (outline) {
    ctx.lineWidth = outline;
    ctx.strokeText(value, 0, 0);
  }
  ctx.fillText(value, 0, 0);
  ctx.restore();
}

interface ArcOptions {
  fontSize: number;
  color: string;
  /** Bottom text runs left to right along the lower half of the circle. */
  side: 'top' | 'bottom';
}

/** Text along a circle, centred at the top or bottom. */
export function drawTextOnArc(ctx: Context, value: string, cx: number, cy: number, radius: number, options: ArcOptions) {
  const { fontSize, color, side } = options;
  const direction = side === 'top' ? 1 : -1;
  ctx.save();
  ctx.font = `bold ${fontSize}px ${LABEL_FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.translate(cx, cy);
  const widths = Array.from(value, (char) => ctx.measureText(char).width);
  let position = -widths.reduce((sum, width) => sum + width, 0) / 2;
  Array.from(value).forEach((char, index) => {
    ctx.save();
    ctx.rotate((direction * (position + widths[index] / 2)) / radius);
    ctx.fillText(char, 0, -direction * radius);
    ctx.restore();
    position += widths[index];
  });
  ctx.restore();
}
