import type { Mark } from '../plate/countries';
import { drawCircle } from './shapes';
import { drawLabel, drawTextOnArc, type Context } from './text';

const SILVER = '#B9BDC1';
const DARK_SILVER = '#8C9196';

/**
 * Small official stickers and stamps between the letters. They are simplified:
 * in the exported image each is only a few pixels wide.
 */
export function drawMark(ctx: Context, mark: Mark, x: number, y: number, color: string) {
  switch (mark) {
    case 'belgium': // embossed seal above the first dash, dealer's sticker below
      drawDash(ctx, x, y, color);
      drawBelgianSeal(ctx, x, y - 28, color);
      ctx.strokeStyle = SILVER;
      ctx.lineWidth = 0.6;
      ctx.strokeRect(x - 8, y + 24, 16, 16);
      drawLabel(ctx, 'DIV', x, y + 28.5, { capHeight: 4, color: DARK_SILVER, bold: false });
      ctx.fillStyle = SILVER;
      for (const line of [33, 36]) ctx.fillRect(x - 5.5, y + line, 11, 1);
      break;
    case 'bulgaria':
      drawSilverSeal(ctx, x, y, 6);
      break;
    case 'greece': // seal above the dash
      drawDash(ctx, x, y, color);
      drawGreekSeal(ctx, x, y - 20, color);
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

/** Upright oval with a V-shaped sign. */
function drawBelgianSeal(ctx: Context, x: number, y: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.ellipse(0, 0, 8.2, 13, 0, 0, Math.PI * 2);
  ctx.moveTo(6.6, 0);
  ctx.ellipse(0, 0, 6.6, 11.2, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.stroke(new Path2D('M-5,-6.5 L-1.4,7.5 Q0,9.5 1.4,7.5 L5,-6.5 M-3,-7.5 L0,3.5 L3,-7.5 Q0,-10 -3,-7.5'));
  ctx.restore();
}

/** The cross on a shield, surrounded by "Hellenic Republic" and the ministry. */
function drawGreekSeal(ctx: Context, x: number, y: number, color: string) {
  drawCircle(ctx, x, y, 12, { stroke: color, lineWidth: 0.9 });
  drawCircle(ctx, x, y, 6.6, { stroke: color, lineWidth: 0.7 });
  drawTextOnArc(ctx, 'ΕΛΛΗΝΙΚΗ ΔΗΜΟΚΡΑΤΙΑ', x, y, 8.2, { fontSize: 3.1, color, side: 'top' });
  drawTextOnArc(ctx, '·Υ.Μ.Ε·', x, y, 10.4, { fontSize: 3.1, color, side: 'bottom' });
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  // A shield with the cross left out.
  ctx.fill(new Path2D('M-3.9,-4 H-.8 V-1 H-3.9Z M.8,-4 H3.9 V-1 H.8Z M-3.9,.6 H-.8 V4.6 Q-3.7,3.6 -3.9,.6Z M.8,.6 H3.9 Q3.7,3.6 .8,4.6Z'));
  ctx.restore();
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
