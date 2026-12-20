import { domToPng } from 'modern-screenshot';
import { GermanPlateConfig } from '@/types/plate';

/** Target width (in px) of the exported PNG. Height is derived from aspect ratio. */
const EXPORT_WIDTH = 420;

/** Build a filesystem-safe download filename from the plate config. */
export function buildPlateFilename(config: GermanPlateConfig): string {
  let baseName: string;
  switch (config.country) {
    case 'D': // Germany: cityCode + letters + numbers + suffix
      baseName = `${config.cityCode}${config.letters}${config.numbers}${config.suffix}`;
      break;
    case 'A': // Austria
    case 'H': // Hungary
    case 'SK': // Slovakia
      baseName = `${config.cityCode}${config.plateText}`;
      break;
    case 'CH': // Switzerland: canton + numbers
      baseName = `${config.cityCode}${config.numbers}`;
      break;
    default: // Other countries: plateText or fallback
      baseName = config.plateText || `${config.cityCode}${config.letters}${config.numbers}`;
  }
  const cleanName = baseName.replace(/[^a-zA-Z0-9]/g, '').substring(0, 20);
  return `Plate${cleanName}.png`;
}

/**
 * Render the given plate element to a PNG at {@link EXPORT_WIDTH} and trigger a
 * browser download. Uses `modern-screenshot` (Safari-compatible), capturing at
 * high resolution first and then downscaling on a canvas for crisp output.
 */
export async function exportPlateAsPng(element: HTMLElement, config: GermanPlateConfig): Promise<void> {
  const aspectRatio = element.offsetWidth / element.offsetHeight;
  const exportHeight = Math.round(EXPORT_WIDTH / aspectRatio);

  // Capture at 3x, then downscale for anti-aliased edges.
  const fullDataUrl = await domToPng(element, { scale: 3 });

  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = reject;
    img.src = fullDataUrl;
  });

  const canvas = document.createElement('canvas');
  canvas.width = EXPORT_WIDTH;
  canvas.height = exportHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Failed to get canvas context');
  ctx.drawImage(img, 0, 0, EXPORT_WIDTH, exportHeight);

  const link = document.createElement('a');
  link.download = buildPlateFilename(config);
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
