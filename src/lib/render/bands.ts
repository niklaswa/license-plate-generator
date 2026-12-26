import { drawContained, drawCircle, fillRoundedRect, type Rect } from './shapes';
import { drawLabel, type Context } from './text';

const EU_BLUE = '#003399';
const STAR_YELLOW = '#FFCC00';
const UK_BLUE = '#012169';
const EV_GREEN = '#00B74F'; // Pantone 7481 C
const LABEL_HEIGHT = 20;

/** Stars and flags sit in the upper part of a band, the code in the lower. */
const symbolY = (band: Rect) => band.y + band.height * 0.32;
const labelY = (band: Rect) => band.y + band.height * 0.78;
const centerX = (band: Rect) => band.x + band.width / 2;

function fillBand(ctx: Context, band: Rect, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(band.x, band.y, band.width, band.height);
}

export function drawEuBand(ctx: Context, band: Rect, countryCode: string) {
  fillBand(ctx, band, EU_BLUE);
  ctx.fillStyle = STAR_YELLOW;
  for (let i = 0; i < 12; i++) {
    const angle = (i * Math.PI) / 6;
    drawStar(ctx, centerX(band) + 14 * Math.sin(angle), symbolY(band) - 14 * Math.cos(angle), 2.7);
  }
  drawLabel(ctx, countryCode, centerX(band), labelY(band), {
    capHeight: LABEL_HEIGHT, color: '#FFFFFF', maxWidth: band.width - 8,
  });
}

/** DIN approval mark, stamped faintly into the circle of stars. */
export function drawDinMark(ctx: Context, band: Rect) {
  ctx.save();
  ctx.globalAlpha = 0.18;
  const lines: [text: string, y: number, height: number][] = [['DIN', -5, 4], ['GEPRÜFT', 0.5, 2.6], ['74069/30', 5, 2.4]];
  for (const [text, y, capHeight] of lines) {
    drawLabel(ctx, text, centerX(band), symbolY(band) + y, { capHeight, color: '#000000', maxWidth: 19 });
  }
  ctx.restore();
}

export function drawNorwayBand(ctx: Context, band: Rect, flag: HTMLCanvasElement | undefined) {
  fillBand(ctx, band, EU_BLUE);
  if (flag) drawContained(ctx, flag, { x: centerX(band) - 16, y: symbolY(band) - 12, width: 32, height: 24 });
  drawLabel(ctx, 'N', centerX(band), labelY(band), { capHeight: LABEL_HEIGHT, color: '#FFFFFF' });
}

export function drawUkBand(ctx: Context, band: Rect, options: { flag: HTMLCanvasElement | undefined; code: string; showFlag: boolean; electric: boolean }) {
  const { flag, code, showFlag, electric } = options;
  if (electric) fillBand(ctx, band, EV_GREEN);
  if (!showFlag) return;
  if (flag) drawContained(ctx, flag, { x: centerX(band) - 16, y: symbolY(band) - 10, width: 32, height: 20 });
  drawLabel(ctx, code, centerX(band), labelY(band), {
    capHeight: 17, color: electric ? '#FFFFFF' : UK_BLUE, maxWidth: band.width - 10,
  });
}

/** Bundeswehr plates show the German flag instead of the EU stars. */
export function drawGermanFlagBand(ctx: Context, band: Rect) {
  ['#000000', '#DD0000', '#FFCE00'].forEach((color, index) => {
    ctx.fillStyle = color;
    ctx.fillRect(band.x, band.y + (band.height / 3) * index, band.width, band.height / 3);
  });
}

interface RightBandOptions {
  code: string;
  /** Italian year of registration. */
  year: string | null;
  arms: HTMLCanvasElement | undefined;
  /** Puts dark logos on a white field. */
  whiteField?: boolean;
}

/** French department below the region's emblem, or Italian province below the year. */
export function drawRightBand(ctx: Context, band: Rect, country: 'F' | 'I', { code, year, arms, whiteField }: RightBandOptions) {
  fillBand(ctx, band, EU_BLUE);
  const x = centerX(band);
  if (country === 'I' && arms) {
    drawAutonomousProvince(ctx, band, { code, year, arms });
    return;
  }
  if (year) drawYear(ctx, x, symbolY(band) - 4, year);
  if (whiteField) fillRoundedRect(ctx, { x: x - 19, y: symbolY(band) - 14, width: 38, height: 26 }, 1.5, '#FFFFFF');
  if (arms) drawContained(ctx, arms, whiteField ? { x: x - 17.5, y: symbolY(band) - 12, width: 35, height: 22 } : { x: x - 17, y: symbolY(band) - 20, width: 34, height: 38 });
  drawLabel(ctx, code, x, labelY(band), { capHeight: LABEL_HEIGHT, color: '#FFFFFF', maxWidth: band.width - 10 });
}

/** A large first and a small second letter leave room for the coat of arms. */
function drawAutonomousProvince(ctx: Context, band: Rect, { code, year, arms }: RightBandOptions) {
  const x = centerX(band);
  const bottom = band.y + band.height - 10;
  if (year) drawYear(ctx, x + 2, band.y + 21, year);
  drawLabel(ctx, code.slice(0, 1), x - 10, bottom - 15, { capHeight: 30, color: '#FFFFFF', maxWidth: 17 });
  drawLabel(ctx, code.slice(1), x + 10, bottom - 8, { capHeight: 16, color: '#FFFFFF', maxWidth: 13 });
  if (arms) drawContained(ctx, arms, { x: x + 2, y: bottom - 38, width: 17, height: 19 });
}

function drawYear(ctx: Context, x: number, y: number, year: string) {
  drawCircle(ctx, x, y, 15, { stroke: STAR_YELLOW, lineWidth: 2 });
  drawLabel(ctx, year, x, y, { capHeight: 13, color: STAR_YELLOW, maxWidth: 20 });
}

function drawStar(ctx: Context, cx: number, cy: number, radius: number) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5;
    const r = i % 2 === 0 ? radius : radius * 0.4;
    ctx.lineTo(cx + r * Math.sin(angle), cy - r * Math.cos(angle));
  }
  ctx.fill();
}
