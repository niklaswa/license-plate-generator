import type { YearSticker } from '../plate/countries';
import { drawCircle, fillRoundedRect } from './shapes';
import { drawLabel, type Context } from './text';

/** Two round recesses, one above the other. */
const DISC_RADIUS = 13;
const RECESS_RADIUS = 15;
const DISC_OFFSET = 18.5;

const ESTONIAN_SIZE = { width: 32, height: 76 };
const SWEDISH_SIZE = { width: 28, height: 60 };
const NORWEGIAN_SIZE = { width: 27, height: 56 };

/** Repeating every four years, starting with 2008. */
const SWEDISH_COLORS = ['#3F9C4B', '#D6362B', '#3C7FC0', '#F2C21A'];
/** Repeating every three years, starting with 2010. */
const NORWEGIAN_COLORS = ['#F2C21A', '#2B6DB2', '#C4201F'];

const repeat = (colors: string[], start: number, year: number) =>
  colors[(((year - start) % colors.length) + colors.length) % colors.length];
const shortYear = (year: number) => String(year).slice(-2);
/** Position on a dial with January at one o'clock. */
const monthAngle = (month: number) => (month * Math.PI) / 6;

/**
 * Stickers that show until when a car is inspected or paid for. They are
 * simplified, but whatever is legible on a photo is legible here too.
 */
export function drawYearSticker(ctx: Context, sticker: YearSticker, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y);
  switch (sticker.country) {
    case 'CZ':
      drawRecess(ctx, -DISC_OFFSET);
      drawRecess(ctx, DISC_OFFSET);
      if (sticker.inspection) drawCzechInspection(ctx, -DISC_OFFSET, sticker.inspection);
      if (sticker.registration) drawCzechRegistration(ctx, DISC_OFFSET);
      break;
    case 'EST':
      drawEstonianSticker(ctx, sticker.year, sticker.month);
      break;
    case 'LT':
      drawRecess(ctx, -DISC_OFFSET);
      drawRecess(ctx, DISC_OFFSET);
      drawLithuanianInspection(ctx, -DISC_OFFSET, sticker.year, sticker.month);
      drawLithuanianHologram(ctx, DISC_OFFSET, sticker.plate);
      break;
    case 'N':
      drawNorwegianSticker(ctx, sticker.year);
      break;
    case 'S':
      drawSwedishSticker(ctx, sticker.year, sticker.month, sticker.plate);
      break;
  }
  ctx.restore();
}

/** Adds the outline of a sticker's foil to the current path. */
export function traceYearSticker(ctx: Context, sticker: YearSticker, x: number, y: number) {
  const disc = (centerY: number) => {
    ctx.moveTo(x + DISC_RADIUS, centerY);
    ctx.arc(x, centerY, DISC_RADIUS, 0, Math.PI * 2);
  };
  const box = ({ width, height }: { width: number; height: number }) => ctx.rect(x - width / 2, y - height / 2, width, height);
  switch (sticker.country) {
    case 'CZ':
      if (sticker.inspection) disc(y - DISC_OFFSET);
      if (sticker.registration) disc(y + DISC_OFFSET);
      return;
    case 'LT':
      disc(y - DISC_OFFSET);
      return disc(y + DISC_OFFSET);
    case 'EST':
      return box(ESTONIAN_SIZE);
    case 'N':
      return box(NORWEGIAN_SIZE);
    case 'S':
      return box(SWEDISH_SIZE);
  }
}

function drawRecess(ctx: Context, y: number) {
  drawCircle(ctx, 0, y, RECESS_RADIUS, { stroke: '#D3D7DA', lineWidth: 0.8 });
}

/** Red hexagon with the months around the year. A hole marks the month. */
function drawCzechInspection(ctx: Context, y: number, { year, month }: { year: number; month: number }) {
  drawCircle(ctx, 0, y, DISC_RADIUS, { fill: '#FFFFFF' });
  ctx.save();
  ctx.translate(0, y);
  ctx.rotate(0.2); // they are rarely put on straight
  fillHexagon(ctx, DISC_RADIUS - 0.5, '#C5281F');
  fillHexagon(ctx, 5.6, '#DCE4EA');
  for (let i = 1; i <= 12; i++) {
    ctx.save();
    ctx.rotate(monthAngle(i));
    if (i === month) drawCircle(ctx, 0, -8.3, 1.5, { fill: '#FFFFFF' });
    else drawLabel(ctx, String(i), 0, -8.3, { capHeight: 1.9, color: '#3A0705' });
    ctx.restore();
  }
  drawLabel(ctx, shortYear(year), 0, 0, { capHeight: 4.4, color: '#222222' });
  ctx.restore();
}

/** Hologram with the quarters of the coat of arms, which are too small for the lions. */
function drawCzechRegistration(ctx: Context, y: number) {
  drawCircle(ctx, 0, y, DISC_RADIUS, { fill: '#E4E8EA' });
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, y, DISC_RADIUS, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = '#C9B9C4';
  ctx.lineWidth = 0.35;
  ctx.beginPath();
  for (let line = -14; line < -7; line += 1.6) {
    ctx.moveTo(-14, y + line);
    for (let x = -14; x < 14; x += 4) ctx.quadraticCurveTo(x + 2, y + line - 2, x + 4, y + line);
  }
  ctx.stroke();
  const quarters: [x: number, y: number, field: string, figure: string][] = [
    [-7, -7, '#C4E3EC', '#E9F4F7'], [0, -7, '#EEF0E6', '#8F8A63'], [-7, 0, '#EFE9EF', '#5B4660'], [0, 0, '#C4E3EC', '#E9F4F7'],
  ];
  for (const [left, top, field, figure] of quarters) {
    ctx.fillStyle = field;
    ctx.fillRect(left, y + top, 7, 7);
    drawEagle(ctx, left + 3.5, y + top + 3.5, 2.6, figure);
  }
  ctx.fillStyle = '#7E9189';
  ctx.beginPath();
  ctx.ellipse(0, y + 13.5, 11, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();
  drawLabel(ctx, 'ČR', 0, y + 10.7, { capHeight: 2.6, color: '#EEF2F0' });
  ctx.restore();
  drawCircle(ctx, 0, y, DISC_RADIUS, { stroke: '#BFC5C9', lineWidth: 0.5 });
}

/** Spread wings, body and tail. */
function drawEagle(ctx: Context, x: number, y: number, size: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.fillStyle = color;
  ctx.fill(new Path2D('M0,-1 L.25,-.6 L.9,-.9 L.8,.3 L.3,.2 L.45,1 L0,.7 L-.45,1 L-.3,.2 L-.8,.3 L-.9,-.9 L-.25,-.6Z'));
  ctx.restore();
}

function fillHexagon(ctx: Context, radius: number, color: string) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) ctx.lineTo(radius * Math.cos((i * Math.PI) / 3), radius * Math.sin((i * Math.PI) / 3));
  ctx.fillStyle = color;
  ctx.fill();
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

/** Tall sticker of the vehicle register (ARK), with a hole at the month. */
function drawEstonianSticker(ctx: Context, year: number, month: number) {
  const { width, height } = ESTONIAN_SIZE;
  const orange = '#F0501E';
  const left = -width / 2;
  const top = -height / 2;
  fillRoundedRect(ctx, { x: left, y: top, width, height }, 1.5, '#FFFFFF');
  fillRoundedRect(ctx, { x: left + 1, y: top + 1, width: width - 2, height: height - 2 }, 1, orange);

  // Between the strips with the months, the orange is broken up by white lettering.
  ctx.save();
  ctx.beginPath();
  ctx.rect(-10, top + 1, 20, height - 2);
  ctx.clip();
  for (let row = 0; row < 19; row++) {
    for (let column = -1; column < 2; column++) {
      drawLabel(ctx, 'ARK', column * 8 + (row % 2) * 4, top + 3 + row * 4, { capHeight: 3, color: '#FFFFFF' });
    }
  }
  ctx.restore();
  ctx.fillStyle = '#7A220A';
  for (const x of [-10.2, 9.8]) ctx.fillRect(x, top + 1, 0.4, height - 2);

  ctx.beginPath();
  ctx.ellipse(0, top + 8, 9.4, 4.8, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 0.4;
  ctx.stroke();
  drawLabel(ctx, 'ARK', 0, top + 8, { capHeight: 5, color: '#000000', maxWidth: 13 });

  Array.from(shortYear(year)).forEach((digit, index) => drawOutlinedDigit(ctx, digit, top + 27 + index * 27, 22));
  ROMAN.forEach((label, index) => {
    const x = index < 6 ? -12.6 : 12.6;
    const y = top + 8 + (index % 6) * 12.2;
    if (index + 1 === month) drawCircle(ctx, x, y, 1.7, { fill: '#FFFFFF' });
    else drawLabel(ctx, label, x, y, { capHeight: 3.4, color: '#3A1005', maxWidth: 4 });
  });
}

function drawOutlinedDigit(ctx: Context, digit: string, y: number, capHeight: number) {
  for (const [dx, dy, outline] of [[1.1, 1.1, 1.2], [0, 0, 2.4]]) {
    ctx.save();
    ctx.translate(dx, dy);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineJoin = 'round';
    drawLabel(ctx, digit, 0, y, { capHeight, color: '#000000', outline });
    ctx.restore();
  }
}

/** Blue disc with twelve sectors, the month is cut out. */
function drawLithuanianInspection(ctx: Context, y: number, year: number, month: number) {
  drawCircle(ctx, 0, y, DISC_RADIUS, { fill: '#FFFFFF' });
  drawCircle(ctx, 0, y, DISC_RADIUS - 0.7, { fill: '#1E74B8', stroke: '#0E2A40', lineWidth: 0.7 });
  ctx.save();
  ctx.translate(0, y);
  ctx.strokeStyle = '#0E2A40';
  ctx.lineWidth = 0.5;
  for (let i = 1; i <= 12; i++) {
    ctx.save();
    ctx.rotate(monthAngle(i));
    drawLabel(ctx, String(i), 0, -8.9, { capHeight: 2, color: '#0E2A40' });
    if (i === month) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-1.1, -DISC_RADIUS + 0.7, 2.2, 5.6);
    }
    ctx.rotate(Math.PI / 12);
    ctx.beginPath();
    ctx.moveTo(0, -DISC_RADIUS + 1);
    ctx.lineTo(0, -6.5);
    ctx.stroke();
    ctx.restore();
  }
  drawCircle(ctx, 0, 0, 5.6, { stroke: '#0E2A40', lineWidth: 0.6 });
  drawLabel(ctx, shortYear(year), 0, 0, { capHeight: 4.6, color: '#0E2A40' });
  ctx.restore();
}

/** Hologram with rays behind a bar, and the plate's number below. */
function drawLithuanianHologram(ctx: Context, y: number, plate: string) {
  drawCircle(ctx, 0, y, DISC_RADIUS, { fill: '#D3EEF2', stroke: '#B4CBD2', lineWidth: 0.5 });
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  for (let i = 0; i < 36; i++) {
    const angle = (i * Math.PI) / 18;
    ctx.moveTo(4 * Math.cos(angle), y + 4 * Math.sin(angle));
    ctx.lineTo(12.6 * Math.cos(angle), y + 12.6 * Math.sin(angle));
  }
  ctx.stroke();
  ctx.fillStyle = '#F4F8FC';
  ctx.strokeStyle = '#8093CC';
  ctx.lineWidth = 0.7;
  ctx.fillRect(-11.5, y - 1.8, 23, 3.6);
  ctx.strokeRect(-11.5, y - 1.8, 23, 3.6);
  drawCircle(ctx, 0, y, 3.6, { fill: '#F4F8FC', stroke: '#8093CC', lineWidth: 0.9 });
  drawCircle(ctx, 0, y, 1.6, { fill: '#8093CC' });
  drawLabel(ctx, plate, 0, y + 8, { capHeight: 2.2, color: '#1B2A33', maxWidth: 14 });
}

/** Three crowns and the year above the month, with the number of the plate below. */
function drawSwedishSticker(ctx: Context, year: number, month: number, plate: string) {
  const { width, height } = SWEDISH_SIZE;
  const left = -width / 2;
  const top = -height / 2;
  const color = repeat(SWEDISH_COLORS, 2008, year);
  fillRoundedRect(ctx, { x: left, y: top, width, height }, 1, '#F7F7F4');
  ctx.fillStyle = color;
  ctx.fillRect(left, top, width, 16);
  ctx.fillRect(left, top + 42, width, 3);
  ctx.fillStyle = '#D9DBDA';
  ctx.fillRect(left, top + 16, width, 26);
  for (const [x, y] of [[-10, 5.5], [-4, 5.5], [-7, 11]]) drawCrown(ctx, x, top + y);
  drawLabel(ctx, shortYear(year), 6.5, top + 8, { capHeight: 8.5, color: '#000000' });
  drawLabel(ctx, String(month), 0, top + 29, { capHeight: 17, color: '#000000', maxWidth: width - 6 });
  drawLabel(ctx, plate, 0, top + 52.5, { capHeight: 5, color: '#000000', maxWidth: width - 4 });
  ctx.strokeStyle = '#A9ACAA';
  ctx.lineWidth = 0.4;
  ctx.strokeRect(left, top, width, height);
}

function drawCrown(ctx: Context, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#000000';
  ctx.fill(new Path2D('M-2.2,1.6 L-2.6,-1.2 L-1.2,0 L0,-2 L1.2,0 L2.6,-1.2 L2.2,1.6Z'));
  ctx.restore();
}

/** Widths of the bars and the gaps between them, starting with a bar. */
const BARCODE = '2112131221311221121312112213112';

/** Printed for a wide format, but put on turned by 90 degrees. */
function drawNorwegianSticker(ctx: Context, year: number) {
  const { width: height, height: width } = NORWEGIAN_SIZE;
  const left = -width / 2;
  const top = -height / 2;
  ctx.save();
  ctx.rotate(Math.PI / 2);
  fillRoundedRect(ctx, { x: left, y: top, width, height }, 1, '#FBFBF8');
  ctx.fillStyle = repeat(NORWEGIAN_COLORS, 2010, year);
  ctx.fillRect(left, top + 11, width, height - 11);
  drawLabel(ctx, String(year), 11, top + 19, { capHeight: 8.5, color: '#000000' });

  ctx.fillStyle = '#000000';
  let x = left + 18;
  Array.from(BARCODE, Number).forEach((bar, index) => {
    const barWidth = bar * 0.72;
    if (index % 2 === 0) ctx.fillRect(x, top + 2, barWidth, 7.5);
    x += barWidth;
  });
  drawLabel(ctx, 'N', left + 9, top + 5.8, { capHeight: 5, color: '#000000' });

  // Faint embossed coat of arms.
  ctx.strokeStyle = 'rgb(0 0 0 / 0.35)';
  ctx.lineWidth = 0.6;
  ctx.stroke(new Path2D(`M${left + 5},${top + 14} h8 v5 q0,4 -4,5.5 q-4,-1.5 -4,-5.5Z`));
  ctx.restore();
}
