'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import LicensePlate from '@/components/LicensePlate';
import { PlateConfig } from '@/types/plate';
import { buildFullConfig } from '@/lib/plateDefaults';

function parseConfig(searchParams: URLSearchParams): PlateConfig | null {
  const configParam = searchParams.get('config');
  if (!configParam) {
    return null;
  }
  try {
    return buildFullConfig(JSON.parse(atob(configParam)));
  } catch {
    return null;
  }
}

function parseScale(searchParams: URLSearchParams): number {
  const scaleParam = searchParams.get('scale');
  if (!scaleParam) {
    return 3;
  }
  const parsed = Number(scaleParam);
  return Number.isFinite(parsed) && parsed >= 1 && parsed <= 10 ? parsed : 3;
}

const FONT_FACES = [
  '105px EuroPlate',
  '105px "Alte DIN 1451"',
  '105px "Google Sans"',
  '105px Tratex',
  '105px UKNumberPlate',
  '600 105px MyriadPro',
];

function useFontsReady(enabled: boolean): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;
    console.log('Starting font loading...');

    const loadFonts = async () => {
      const fontPromises = FONT_FACES.map(async (f) => {
        try {
          await document.fonts.load(f);
          console.log(`Font loaded: ${f}`);
        } catch (e) {
          console.warn(`Font failed to load: ${f}`, e);
        }
      });

      // Add a timeout for font loading to prevent infinite hang
      const timeout = new Promise((resolve) => setTimeout(() => {
        console.warn('Font loading timed out after 10s');
        resolve(null);
      }, 10000));

      await Promise.race([Promise.all(fontPromises), timeout]);

      if (cancelled) return;

      console.log('Fonts ready, marking component as ready');
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (!cancelled) setReady(true);
        });
      });
    };

    loadFonts();
    return () => { cancelled = true; };
  }, [enabled]);

  return ready;
}

function RenderPlate() {
  const searchParams = useSearchParams();
  const config = useMemo(() => parseConfig(searchParams), [searchParams]);
  const scale = useMemo(() => parseScale(searchParams), [searchParams]);
  const ready = useFontsReady(config !== null);

  if (!config) {
    return <div>No config provided</div>;
  }

  return (
    <div
      data-ready={ready ? 'true' : 'false'}
      style={{ display: 'inline-block', padding: 0, margin: 0 }}
    >
      <LicensePlate config={config} scale={scale} />
    </div>
  );
}

export default function RenderPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <RenderPlate />
    </Suspense>
  );
}
