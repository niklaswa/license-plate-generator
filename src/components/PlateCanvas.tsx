import { useEffect, useRef } from 'react';
import type { PlateConfig } from '@/lib/plate/types';
import { queueRender } from '@/lib/render/renderQueue';

interface Props {
  config: PlateConfig;
  /** Pixels per millimetre of the plate. */
  scale: number;
  className?: string;
  /** Description for screen readers; without one the image is decorative. */
  label?: string;
}

export function PlateCanvas({ config, scale, className, label }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const key = JSON.stringify(config);

  useEffect(() => {
    const controller = new AbortController();
    queueRender(JSON.parse(key) as PlateConfig, scale, controller.signal).then(
      (image) => {
        const canvas = ref.current;
        if (!image || !canvas || controller.signal.aborted) return;
        canvas.width = image.width;
        canvas.height = image.height;
        canvas.getContext('2d')!.drawImage(image, 0, 0);
      },
      (error) => console.error('Could not draw the plate', error),
    );
    return () => controller.abort();
  }, [key, scale]);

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
