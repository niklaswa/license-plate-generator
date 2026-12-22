import { useEffect, useRef, useState, type PointerEvent } from 'react';
import type { PlateConfig } from '@/lib/plate/types';
import { drawShine, type Shine } from '@/lib/render/shine';
import { PlateCanvas } from './PlateCanvas';

interface Props {
  config: PlateConfig;
  scale: number;
  label: string;
}

const MAX_ANGLE = 15;
/** How far the plate comes closer while the pointer is on it. */
const LIFT = 30;
const STIFFNESS = 190;
/** Follows the pointer calmly, but swings back a little when released. */
const DAMPING = { active: 27, released: 13 };

interface Spring {
  value: number;
  speed: number;
  target: number;
}

const createSpring = (): Spring => ({ value: 0, speed: 0, target: 0 });

/** Returns whether the spring is still moving. */
function advance(spring: Spring, damping: number, seconds: number): boolean {
  spring.speed += ((spring.target - spring.value) * STIFFNESS - spring.speed * damping) * seconds;
  spring.value += spring.speed * seconds;
  if (Math.abs(spring.speed) > 0.002 || Math.abs(spring.target - spring.value) > 0.001) return true;
  spring.value = spring.target;
  spring.speed = 0;
  return false;
}

/** The plate as an object that tilts towards the pointer and catches the light. */
export function InteractivePlate({ config, scale, label }: Props) {
  const [shine, setShine] = useState<Shine | null>(null);
  const plateRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const lightRef = useRef<HTMLCanvasElement>(null);
  const motion = useRef({ x: createSpring(), y: createSpring(), strength: createSpring(), active: false });
  const requestFrame = useRef<() => void>(() => {});

  useEffect(() => {
    const plate = plateRef.current;
    const shadow = shadowRef.current;
    const canvas = lightRef.current;
    if (!plate || !shadow || !canvas || !shine) return;
    const { x, y, strength } = motion.current;
    canvas.width = shine.width;
    canvas.height = shine.height;
    const ctx = canvas.getContext('2d')!;
    const layer = document.createElement('canvas');
    layer.width = shine.width;
    layer.height = shine.height;
    const layerCtx = layer.getContext('2d')!;

    let frame = 0;
    let last = 0;
    const draw = (now: number) => {
      const seconds = last ? Math.min(0.032, (now - last) / 1000) : 0.016;
      last = now;
      const damping = motion.current.active ? DAMPING.active : DAMPING.released;
      const moving = [advance(x, damping, seconds), advance(y, damping, seconds), advance(strength, DAMPING.active, seconds)];

      const lift = Math.max(0, strength.value);
      plate.style.transform = `perspective(1100px) translateZ(${lift * LIFT}px) rotateX(${-y.value * MAX_ANGLE}deg) rotateY(${x.value * MAX_ANGLE}deg)`;
      shadow.style.transform = `translate(${-x.value * 16}px, ${10 - y.value * 12 + lift * 8}px)`;
      drawShine(ctx, layerCtx, shine, { x: x.value, y: y.value, strength: Math.min(1, lift) });

      frame = moving.includes(true) ? requestAnimationFrame(draw) : 0;
      if (!frame) last = 0;
    };
    requestFrame.current = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    requestFrame.current();
    return () => {
      cancelAnimationFrame(frame);
      requestFrame.current = () => {};
    };
  }, [shine]);

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = event.currentTarget.getBoundingClientRect();
    const position = (value: number) => Math.max(-1, Math.min(1, value * 2 - 1));
    const { x, y, strength } = motion.current;
    x.target = position((event.clientX - box.left) / box.width);
    y.target = position((event.clientY - box.top) / box.height);
    strength.target = 1;
    motion.current.active = true;
    requestFrame.current();
  };

  const release = () => {
    const { x, y, strength } = motion.current;
    x.target = y.target = strength.target = 0;
    motion.current.active = false;
    requestFrame.current();
  };

  return (
    // This box stays still, so the plate doesn't move away from the pointer.
    <div
      className="max-w-full touch-pan-y"
      onPointerMove={follow}
      onPointerLeave={release}
      onPointerCancel={release}
    >
      <div ref={plateRef} className="relative will-change-transform">
        {/* Blurred only once and then just moved, which a CSS drop shadow can't do. */}
        <div ref={shadowRef} aria-hidden className="pointer-events-none absolute inset-1 translate-y-2.5 rounded-xl bg-[rgb(20_30_45/0.4)] blur-md will-change-transform" />
        <PlateCanvas
          config={config}
          scale={scale}
          label={label}
          onShine={setShine}
          className="relative block max-h-28 max-w-full sm:max-h-44"
        />
        <canvas ref={lightRef} aria-hidden className="pointer-events-none absolute inset-0 size-full" />
      </div>
    </div>
  );
}
