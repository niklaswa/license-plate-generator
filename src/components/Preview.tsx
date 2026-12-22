import { useState } from 'react';
import type { Translations } from '@/i18n';
import { configToHash } from '@/lib/plate/hash';
import { getPlateText } from '@/lib/plate/countries';
import type { PlateConfig } from '@/lib/plate/types';
import { downloadPlate, RENDER_SCALE } from '@/lib/render/exportPlate';
import { PlateCanvas } from './PlateCanvas';

const MESSAGE_DURATION = 2000;

interface Props {
  config: PlateConfig;
  t: Translations;
}

/** The plate itself with everything you can do with it. Stays in view. */
export function Preview({ config, t }: Props) {
  const [status, setStatus] = useState<'idle' | 'exporting' | 'failed'>('idle');
  const [copied, setCopied] = useState(false);

  const exportPng = async () => {
    setStatus('exporting');
    try {
      await downloadPlate(config);
      setStatus('idle');
    } catch (error) {
      console.error('Export failed', error);
      setStatus('failed');
    }
  };

  const copyLink = async () => {
    const url = new URL(window.location.href);
    url.hash = configToHash(config);
    await navigator.clipboard.writeText(url.href);
    setCopied(true);
    setTimeout(() => setCopied(false), MESSAGE_DURATION);
  };

  return (
    <section aria-label={t.preview} className="sticky top-0 z-10 border-y border-line bg-stage px-4 py-4 sm:py-8">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 sm:gap-6">
        <PlateCanvas
          config={config}
          scale={RENDER_SCALE}
          label={getPlateText(config)}
          className="plate-shadow max-h-28 max-w-full object-contain sm:max-h-44"
        />
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          <button
            type="button"
            data-export
            disabled={status === 'exporting'}
            onClick={exportPng}
            title={t.exportHint}
            className="h-11 cursor-pointer rounded-lg bg-accent px-5 font-bold text-on-accent transition duration-200 hover:brightness-110 active:scale-[0.98] disabled:cursor-wait disabled:opacity-70"
          >
            {status === 'exporting' ? t.exporting : t.exportPNG}
          </button>
          <button
            type="button"
            onClick={copyLink}
            className="h-11 cursor-pointer font-bold underline-offset-4 transition-colors duration-200 hover:text-accent hover:underline active:translate-y-px"
          >
            {copied ? t.linkCopied : t.copyLink}
          </button>
        </div>
        {status === 'failed' && <p role="alert" className="text-sm font-bold text-danger">{t.exportFailed}</p>}
      </div>
    </section>
  );
}
