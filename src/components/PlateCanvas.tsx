import { useEffect, useRef } from 'react';
import type { PlateConfig } from '@/lib/plate/types';
import { renderPlate, renderPlateWithShine } from '@/lib/render/renderPlate';
import { queueRender } from '@/lib/render/renderQueue';
import type { Shine } from '@/lib/render/shine';

interface Props {
  config: PlateConfig;
  /** Pixels per millimetre of the plate. */
  scale: number;
  className?: string;
  /** Description for screen readers; without one the image is decorative. */
  label?: string;
  /** Called with every new image, to let light move across it. */
  onShine?: (shine: Shine) => void;
}

export function PlateCanvas({ config, scale, className, label, onShine }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const key = JSON.stringify(config);

  useEffect(() => {
    const controller = new AbortController();
    const render = async () => {
      const plate = JSON.parse(key) as PlateConfig;
      return onShine ? renderPlateWithShine(plate, scale) : { image: await renderPlate(plate, scale), shine: null };
    };
    queueRender(render, controller.signal).then(
      (result) => {
        const canvas = ref.current;
        if (!result || !canvas || controller.signal.aborted) return;
        const { image, shine } = result;
        canvas.width = image.width;
        canvas.height = image.height;
        canvas.getContext('2d')!.drawImage(image, 0, 0);
        if (shine) onShine?.(shine);
      },
      (error) => console.error('Could not draw the plate', error),
    );
    return () => controller.abort();
  }, [key, scale, onShine]);

  return (
    <canvas
      ref={ref}
      width={520 * scale}
      height={110 * scale}
      className={className}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    />
  );
}
