import './node/globals';
import type { Canvas } from '@napi-rs/canvas';
import type { PlateConfig } from '../src/lib/plate/types';
import { renderPlate } from '../src/lib/render/renderPlate';

export async function renderPng(config: PlateConfig, scale: number): Promise<Buffer> {
  const canvas = (await renderPlate(config, scale)) as unknown as Canvas;
  return canvas.encode('png');
}
