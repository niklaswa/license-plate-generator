import { createCanvas, ImageData, Path2D } from '@napi-rs/canvas';

/** The few parts of a browser that the drawing code needs. */
Object.assign(globalThis, {
  ImageData,
  Path2D,
  document: { createElement: () => createCanvas(1, 1) },
});
