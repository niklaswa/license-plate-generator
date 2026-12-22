/** Loading fonts and images in the browser. The command line tool has its own version in cli/node. */

/** Makes sure that a font from globals.css is ready, given as in the CSS font property. */
export async function loadFont(font: string): Promise<void> {
  await document.fonts.load(font);
}

/**
 * Many of the coats of arms have no width and height, and Firefox refuses to
 * draw such SVGs to a canvas. So give every file an explicit size first.
 * Some are so detailed that drawing them takes a second, so draw them only once.
 */
export async function loadSvg(path: string, size: number): Promise<HTMLCanvasElement> {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Could not load ${path}: ${response.status}`);
  const svg = new DOMParser().parseFromString(await response.text(), 'image/svg+xml').documentElement;

  if (!svg.hasAttribute('viewBox')) {
    svg.setAttribute('viewBox', `0 0 ${parseFloat(svg.getAttribute('width')!)} ${parseFloat(svg.getAttribute('height')!)}`);
  }
  const [, , width, height] = svg.getAttribute('viewBox')!.trim().split(/[\s,]+/).map(Number);
  const scale = size / Math.max(width, height);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  svg.setAttribute('width', String(canvas.width));
  svg.setAttribute('height', String(canvas.height));

  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' }));
  const image = new Image();
  image.src = url;
  try {
    await image.decode();
    canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
  } finally {
    URL.revokeObjectURL(url);
  }
  return canvas;
}
