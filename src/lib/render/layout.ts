import { getPlateFont, getSpec, type Mark, type PlateItem, type PlateFont, type YearSticker } from '../plate/countries';
import type { PlateConfig } from '../plate/types';
import type { PlacedText } from './plateText';
import { inset, type Rect } from './shapes';
import { layoutText, plateFontSize, plateFontString, type Context } from './text';

/** All measurements are in millimetres of the real plate. */
const DEFAULT_BORDER = 3;
const EDGE = 1.5;
const BAND_WIDTH = 45;
const PADDING = 7;
const ITEM_GAP = 7;
const SEASON_WIDTH = 34;
const MIN_COMPACT_WIDTH = 340;
const DOT_WIDTH = 16;

const INSPECTION_DIAMETER = 35;
const SEAL_DIAMETER = 43;
const STICKER_GAP = 4;
const DIPLOMATIC_STICKER_GAP = 14;

type Sized<K extends PlateItem['kind']> = Extract<PlateItem, { kind: K }> & { box: Rect };

export interface PlateLayout {
  /** Size of the whole image including the white edge. */
  width: number;
  height: number;
  edge: number;
  border: number;
  plate: Rect;
  /** Outer edge of the border. */
  outline: Rect;
  /** Area inside the border. */
  inner: Rect;
  band: Rect | null;
  rightBand: Rect | null;
  texts: PlacedText[];
  emblems: Sized<'emblem'>[];
  stickers: { inspection: Circle | null; seal: Circle | null; dash: Rect | null; item: Extract<PlateItem, { kind: 'seals' }> }[];
  dots: { x: number; y: number }[];
  marks: { mark: Mark; x: number; y: number }[];
  yearStickers: { sticker: YearSticker; x: number; y: number }[];
  season: { x: number; y: number } | null;
}

interface Circle {
  x: number;
  y: number;
  diameter: number;
}

export function layoutPlate(ctx: Context, config: PlateConfig): PlateLayout {
  const spec = getSpec(config);
  const size = spec.size(config);
  const rows = spec.rows(config);
  const capHeight = spec.capHeight(config);
  const font = getPlateFont(config);
  const fontSize = plateFontSize(font, capHeight);
  const measured = rows.map((row) => row.map((item) => measureItem(ctx, item, font, fontSize)));

  const isRaised = config.style !== 'normal';
  const border = spec.borderWidth ?? DEFAULT_BORDER;
  const borderInset = spec.borderInset ?? 0;
  const edge = spec.whiteEdge && !isRaised ? EDGE : 0;
  const hasBand = spec.band === 'eu' ? !config.danishClassic
    : spec.band === 'uk' ? config.ukFlag || config.evStrip
    : spec.band === 'norway';
  const bandWidth = hasBand ? BAND_WIDTH : 0;
  const rightBandWidth = spec.hasRightBand ? BAND_WIDTH : 0;
  const seasonWidth = config.season ? SEASON_WIDTH : 0;
  const reserved = 2 * (borderInset + border) + bandWidth + rightBandWidth + seasonWidth + 2 * PADDING;

  let plateWidth = size.width;
  if (config.width === 'compact') {
    const contentWidth = Math.max(...measured.map(rowWidth));
    plateWidth = Math.min(size.width, Math.max(MIN_COMPACT_WIDTH, reserved + contentWidth));
  }

  const plate: Rect = { x: edge, y: edge, width: plateWidth, height: size.height };
  const outline = inset(plate, borderInset);
  const inner = inset(outline, border);
  const stripes = spec.stripes ? 3 * spec.stripes.thickness + 1 : 0;
  const bandRect = (x: number): Rect => ({
    x, y: inner.y + stripes, width: BAND_WIDTH, height: inner.height - 2 * stripes,
  });

  const layout: PlateLayout = {
    width: plateWidth + 2 * edge,
    height: size.height + 2 * edge,
    edge,
    border,
    plate,
    outline,
    inner,
    band: hasBand ? bandRect(inner.x) : null,
    rightBand: spec.hasRightBand ? bandRect(inner.x + inner.width - BAND_WIDTH) : null,
    texts: [],
    emblems: [],
    stickers: [],
    dots: [],
    marks: [],
    yearStickers: [],
    season: config.season
      ? { x: inner.x + inner.width - SEASON_WIDTH / 2 - 2, y: inner.y + inner.height / 2 }
      : null,
  };

  const contentX = inner.x + bandWidth + PADDING;
  const contentWidth = plateWidth - reserved;
  const caption = spec.caption?.(config) ? CAPTION_HEIGHT : 0;
  const rowHeight = (inner.height - caption) / rows.length;

  measured.forEach((row, index) => {
    const centerY = inner.y + caption + rowHeight * (index + 0.5);
    // Only letters may be squeezed, emblems and stickers keep their shape.
    const total = rowWidth(row);
    const letters = row.reduce((sum, { item, width }) => sum + (item.kind === 'text' ? width : 0), 0);
    const squeeze = total > contentWidth && letters > 0
      ? Math.max(0.1, (contentWidth - (total - letters)) / letters)
      : 1;

    let x = contentX + (contentWidth - (total - letters * (1 - squeeze))) / 2;
    for (const { item, width, run } of row) {
      const placedWidth = item.kind === 'text' ? width * squeeze : width;
      switch (item.kind) {
        case 'text':
          layout.texts.push({
            run: run!,
            font: plateFontString(font, fontSize),
            x,
            baseline: centerY + capHeight / 2,
            squeeze,
          });
          break;
        case 'dot':
          layout.dots.push({ x: x + width / 2, y: centerY });
          break;
        case 'mark':
          layout.marks.push({ mark: item.mark, x: x + width / 2, y: centerY });
          break;
        case 'yearSticker':
          layout.yearStickers.push({ sticker: item.sticker, x: x + width / 2, y: centerY });
          break;
        case 'emblem':
          layout.emblems.push({ ...item, box: { x, y: centerY - item.size / 2, width, height: item.size } });
          break;
        case 'seals':
          layout.stickers.push(placeStickers(item, x + width / 2, centerY));
          break;
      }
      x += placedWidth + ITEM_GAP;
    }
  });
  return layout;
}

/** Height kept free above the letters for a line of small print. */
export const CAPTION_HEIGHT = 21;

interface MeasuredItem {
  item: PlateItem;
  width: number;
  run?: PlacedText['run'];
}

function measureItem(ctx: Context, item: PlateItem, font: PlateFont, fontSize: number): MeasuredItem {
  switch (item.kind) {
    case 'text': {
      const run = layoutText(ctx, item.value, font, fontSize);
      return { item, run, width: run.width };
    }
    case 'dot':
      return { item, width: DOT_WIDTH };
    case 'mark':
    case 'yearSticker':
    case 'emblem':
      return { item, width: item.width };
    case 'seals':
      return { item, width: item.seal ? SEAL_DIAMETER : INSPECTION_DIAMETER };
  }
}

function rowWidth(row: MeasuredItem[]): number {
  return row.reduce((sum, { width }) => sum + width, 0) + ITEM_GAP * Math.max(0, row.length - 1);
}

function placeStickers(item: Extract<PlateItem, { kind: 'seals' }>, x: number, centerY: number): PlateLayout['stickers'][number] {
  const { inspection, seal, keepInspectionSpace, dash } = item;
  if (!seal || (!inspection && !keepInspectionSpace)) {
    return {
      item,
      inspection: inspection && { x, y: centerY, diameter: INSPECTION_DIAMETER },
      seal: seal && { x, y: centerY, diameter: SEAL_DIAMETER },
      dash: null,
    };
  }
  const gap = dash ? DIPLOMATIC_STICKER_GAP : STICKER_GAP;
  const top = centerY - (INSPECTION_DIAMETER + gap + SEAL_DIAMETER) / 2;
  const middle = top + INSPECTION_DIAMETER + gap / 2;
  return {
    item,
    inspection: inspection && { x, y: top + INSPECTION_DIAMETER / 2, diameter: INSPECTION_DIAMETER },
    seal: { x, y: top + INSPECTION_DIAMETER + gap + SEAL_DIAMETER / 2, diameter: SEAL_DIAMETER },
    dash: dash ? { x: x - 20, y: middle - 5, width: 40, height: 10 } : null,
  };
}
