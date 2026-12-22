import type { Mark } from '../plate/countries';
import { drawCircle } from './shapes';
import { drawLabel, type Context } from './text';

const SILVER = '#B9BDC1';
const DARK_SILVER = '#8C9196';

/**
 * Small official stickers and stamps between the letters. They are simplified:
 * in the exported image each is only a few pixels wide.
 */
export function drawMark(ctx: Context, mark: Mark, x: number, y: number, color: string) {
  switch (mark) {
    case 'belgium': // embossed seal above the first dash
      drawDash(ctx, x, y, color);
      drawCircle(ctx, x, y - 17, 6, { stroke: color, lineWidth: 1.2 });
      drawCircle(ctx, x, y - 17, 2.5, { fill: color });
      break;
    case 'bulgaria':
      drawSilverSeal(ctx, x, y, 6);
      break;
    case 'czechia': // registration sticker above, inspection sticker below
      drawCircle(ctx, x, y - 18, 13, { fill: '#FFFFFF', stroke: '#C9CCD0', lineWidth: 1 });
      drawHexagon(ctx, x, y - 18, 10, '#C8202F');
      drawCircle(ctx, x, y - 18, 3.5, { fill: '#FFFFFF' });
      drawCircle(ctx, x, y + 18, 13, { fill: '#FFFFFF', stroke: '#C9CCD0', lineWidth: 1.5 });
      break;
    case 'greece': // seal above the dash
      drawDash(ctx, x, y, color);
      drawSilverSeal(ctx, x, y - 20, 12);
      break;
    case 'italy': // star in a cogwheel
      drawCircle(ctx, x, y, 4.5, { stroke: color, lineWidth: 1.6 });
      drawCircle(ctx, x, y, 1.8, { fill: color });
      break;
    case 'malta': // hologram with the Maltese cross
      ctx.fillStyle = SILVER;
      ctx.fillRect(x - 9, y - 9, 18, 18);
      drawMalteseCross(ctx, x, y, 7);
      break;
    case 'poland': // legalisation mark
      ctx.fillStyle = SILVER;
      ctx.beginPath();
      ctx.roundRect(x - 8, y - 13, 16, 28, 2);
      ctx.fill();
      drawLabel(ctx, 'PL', x, y - 5, { capHeight: 5, color: DARK_SILVER });
      drawLabel(ctx, 'PL', x, y + 7, { capHeight: 5, color: DARK_SILVER });
      break;
  }
}

/** Adds the outline of a mark's hologram or foil to the current path. */
export function traceReflectiveMark(ctx: Context, mark: Mark, x: number, y: number) {
  const disc = (centerY: number, radius: number) => {
    ctx.moveTo(x + radius, centerY);
    ctx.arc(x, centerY, radius, 0, Math.PI * 2);
  };
  switch (mark) {
    case 'bulgaria':
      return disc(y, 6);
    case 'czechia':
      disc(y - 18, 13);
      return disc(y + 18, 13);
    case 'greece':
      return disc(y - 20, 12);
    case 'malta':
      return ctx.rect(x - 9, y - 9, 18, 18);
    case 'poland':
      return ctx.rect(x - 8, y - 13, 16, 28);
  }
}

function drawDash(ctx: Context, x: number, y: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(x - 11, y + 0.5, 22, 9); // same height as the font's hyphen
}

function drawSilverSeal(ctx: Context, x: number, y: number, radius: number) {
  drawCircle(ctx, x, y, radius, { fill: '#DADDE0', stroke: DARK_SILVER, lineWidth: 1.2 });
  drawCircle(ctx, x, y, radius * 0.6, { stroke: DARK_SILVER, lineWidth: 0.8 });
}

function drawHexagon(ctx: Context, x: number, y: number, radius: number, color: string) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3;
    ctx.lineTo(x + radius * Math.cos(angle), y + radius * Math.sin(angle));
  }
  ctx.fillStyle = color;
  ctx.fill();
}

function drawMalteseCross(ctx: Context, x: number, y: number, radius: number) {
  ctx.fillStyle = DARK_SILVER;
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((i * Math.PI) / 2);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-radius * 0.55, -radius);
    ctx.lineTo(0, -radius * 0.7);
    ctx.lineTo(radius * 0.55, -radius);
    ctx.fill();
    ctx.restore();
  }
}
