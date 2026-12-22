import type { Seal } from '../plate/countries';
import { INSPECTION_FONT } from './assets';
import { drawCircle, drawContained } from './shapes';
import { drawTextOnArc, type Context } from './text';

/** Year colours of the German inspection sticker, repeating every six years. */
const YEAR_COLORS = ['#FF5F00', '#0066B3', '#FFCC00', '#8B4513', '#FF69B4', '#009640']; // starting 2025

/** The sticker is described in a 567 x 567 box around this centre. */
const INSPECTION_CENTER = 283.5;
const INSPECTION_OUTER_RADIUS = 278;

/** Dial marks between the months, taken from the official drawing. */
const INSPECTION_MARKS = [
  'M278.5,61.6v-51c-46.1,0.8-89.3,13.1-127.1,34l25.5,44.1C207.1,72.2,241.7,62.4,278.5,61.6z',
  'M390.1,88.8l25.5-44.1c-37.8-20.9-81-33.2-127.1-34v51C325.2,62.4,359.8,72.2,390.1,88.8z',
  'M61.5,283.5c0-1.7,0-3.3,0.1-5h-51c0,1.7-0.1,3.3-0.1,5c0,1.7,0,3.3,0.1,5h51C61.6,286.8,61.5,285.1,61.5,283.5z',
  'M505.4,283.5c0,1.7,0,3.3-0.1,5h51c0-1.7,0.1-3.3,0.1-5c0-1.7,0-3.3-0.1-5h-51C505.4,280.1,505.4,281.8,505.4,283.5z',
  'M283.5,505.4c-1.7,0-3.3,0-5-0.1v51c1.7,0,3.3,0.1,5,0.1c1.7,0,3.3,0,5-0.1v-51C286.8,505.4,285.1,505.4,283.5,505.4z',
  'M176.8,88.8l-25.5-44.1c-2.9,1.6-5.8,3.3-8.7,5l25.5,44.1C171,92.1,173.9,90.4,176.8,88.8z',
  'M390.1,478.1l25.5,44.1c2.9-1.6,5.8-3.3,8.7-5l-25.5-44.1C395.9,474.9,393,476.5,390.1,478.1z',
  'M88.8,390.1l-44.1,25.5c1.6,2.9,3.3,5.8,5,8.7l44.1-25.5C92.1,395.9,90.4,393,88.8,390.1z',
  'M478.1,176.8l44.1-25.5c-1.6-2.9-3.3-5.8-5-8.7l-44.1,25.5C474.9,171,476.5,173.9,478.1,176.8z',
  'M398.7,93.8l25.5-44.1c-2.9-1.7-5.7-3.4-8.7-5l-25.5,44.1C393,90.4,395.9,92.1,398.7,93.8z',
  'M168.2,473.1l-25.5,44.1c2.9,1.7,5.7,3.4,8.7,5l25.5-44.1C173.9,476.5,171,474.9,168.2,473.1z',
  'M473.1,398.7l44.1,25.5c1.7-2.9,3.4-5.7,5-8.7l-44.1-25.5C476.5,393,474.9,395.9,473.1,398.7z',
  'M93.8,168.2l-44.1-25.5c-1.7,2.9-3.4,5.7-5,8.7l44.1,25.5C90.4,173.9,92.1,171,93.8,168.2z',
  'M278.5,209.8v-49.5c-18.7,1.2-36.2,6.5-51.7,15l24.2,41.9C259.3,213,268.6,210.4,278.5,209.8z',
  'M316,217.1l25.5-44.1c-16-8-34-12.6-53-13v49.7C298.3,210.4,307.6,213,316,217.1z',
  'M357.3,283.5c0,1.7-0.1,3.3-0.2,5h52.4c0.1-1.7,0.1-3.3,0.1-5c0-1.7,0-3.3-0.1-5h-52.4C357.3,280.1,357.3,281.8,357.3,283.5z',
  'M209.6,283.5c0-1.7,0.1-3.3,0.2-5h-46.9c-0.1,1.7-0.1,3.3-0.1,5c0,1.7,0,3.3,0.1,5h46.9C209.7,286.8,209.6,285.1,209.6,283.5z',
  'M283.5,357.3c-1.7,0-3.3-0.1-5-0.2v49.5c2.6,0.2,5.2,0.3,7.8,0.3c0.7,0,1.5,0,2.2,0v-49.7C286.8,357.3,285.1,357.3,283.5,357.3z',
  'M316,349.8l25.5,44.1c3-1.5,5.9-3.1,8.8-4.8l-25.6-44.3C321.9,346.7,319,348.3,316,349.8z',
  'M250.9,217.1l-24.2-41.9c-2.9,1.6-5.8,3.3-8.6,5.2l24.1,41.7C245,220.3,247.9,218.6,250.9,217.1z',
  'M349.8,250.9l45.1-26.1c-1.6-2.9-3.3-5.8-5.1-8.6l-45,26C346.7,245,348.3,247.9,349.8,250.9z',
  'M217.1,316l-40.9,23.6c1.5,3,3.2,5.9,4.9,8.7l40.9-23.6C220.3,321.9,218.6,319,217.1,316z',
  'M324.7,222.1l25.6-44.3c-2.8-1.7-5.8-3.3-8.8-4.8L316,217.1C319,218.6,321.9,220.3,324.7,222.1z',
  'M242.3,344.8l-24.1,41.7c2.8,1.8,5.6,3.6,8.6,5.2l24.2-41.9C247.9,348.3,245,346.7,242.3,344.8z',
  'M222.1,242.3l-40.9-23.6c-1.7,2.8-3.4,5.7-4.9,8.7l40.9,23.6C218.6,247.9,220.3,245,222.1,242.3z',
  'M344.8,324.7l45,26c1.8-2.8,3.5-5.7,5.1-8.6L349.8,316C348.3,319,346.7,321.9,344.8,324.7z',
].join('');

/** German inspection sticker ("TÜV"). The month at the top is the due month. */
export function drawInspectionSticker(ctx: Context, x: number, y: number, diameter: number, year: number, month: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(diameter / 2 / INSPECTION_OUTER_RADIUS, diameter / 2 / INSPECTION_OUTER_RADIUS);
  ctx.rotate((month * Math.PI) / 6);

  drawCircle(ctx, 0, 0, 272.9, {
    fill: YEAR_COLORS[(((year - 2025) % 6) + 6) % 6],
    stroke: '#000',
    lineWidth: 10,
  });
  drawCircle(ctx, 0, 0, 73.9, { stroke: '#000', lineWidth: 10 });

  ctx.save();
  ctx.translate(-INSPECTION_CENTER, -INSPECTION_CENTER);
  ctx.fillStyle = '#000';
  ctx.fill(new Path2D(INSPECTION_MARKS));
  ctx.restore();

  ctx.fillStyle = '#000';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold 72px ${INSPECTION_FONT}`;
  for (let i = 1; i <= 12; i++) {
    ctx.save();
    ctx.rotate((-i * Math.PI) / 6); // months run anticlockwise
    ctx.fillText(String(i), 0, -170);
    ctx.restore();
  }
  ctx.font = 'bold 90px Arial, Helvetica, sans-serif';
  ctx.fillText(String(year).slice(-2), 0, 6);
  ctx.restore();
}

/** Round registration seal with the state's coat of arms. */
export function drawRegistrationSeal(ctx: Context, x: number, y: number, diameter: number, seal: Seal, image: HTMLCanvasElement | undefined) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(diameter / 100, diameter / 100); // drawn as a 100 x 100 circle

  drawCircle(ctx, 0, 0, 49, { fill: '#e8e8e8', stroke: '#333', lineWidth: 1.5 });
  drawSecurityPattern(ctx, 47);
  drawCircle(ctx, 0, 0, 35, { stroke: '#ccc', lineWidth: 0.3 });

  if (image) drawContained(ctx, image, { x: -25, y: -25, width: 50, height: 50 });
  drawTextOnArc(ctx, seal.top, 0, 0, 39, { fontSize: fitArcFont(seal.top), color: '#000', side: 'top' });
  drawTextOnArc(ctx, seal.bottom, 0, 0, 44, { fontSize: fitArcFont(seal.bottom), color: '#000', side: 'bottom' });
  ctx.restore();
}

/** Keeps the lettering within roughly half of the circle. */
function fitArcFont(value: string): number {
  const maxLength = 130;
  const averageCharacterWidth = 0.7;
  return Math.min(9.5, maxLength / (value.length * averageCharacterWidth || 1));
}

/** Fine wavy lines behind the coat of arms. */
function drawSecurityPattern(ctx: Context, radius: number) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.beginPath();
  for (let y = -50; y <= 50; y += 5) {
    ctx.moveTo(-50, y);
    for (let x = -50; x < 50; x += 20) {
      ctx.quadraticCurveTo(x + 5, y - 10, x + 10, y);
      ctx.quadraticCurveTo(x + 15, y + 10, x + 20, y);
    }
  }
  ctx.strokeStyle = '#c8c8c8';
  ctx.lineWidth = 0.4;
  ctx.stroke();
  ctx.restore();
}
