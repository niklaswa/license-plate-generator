import { drawRun, type Context, type TextRun } from './text';

export interface PlacedText {
  run: TextRun;
  font: string;
  x: number;
  baseline: number;
  /** Horizontal squeeze, 1 = natural width. */
  squeeze: number;
}

export function drawPlateText(ctx: Context, texts: PlacedText[], color: string) {
  for (const text of texts) {
    ctx.save();
    ctx.translate(text.x, text.baseline);
    ctx.scale(text.squeeze, 1);
    ctx.font = text.font;
    ctx.fillStyle = color;
    drawRun(ctx, text.run);
    ctx.restore();
  }
}
