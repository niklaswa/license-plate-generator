import React from 'react';

/**
 * Decorative full-width horizontal stripes at the top and bottom of a plate.
 * Used for Austria (four red bars) and Croatia (alternating red/blue bars).
 * The four colours map to: top-outer, top-inner, bottom-inner, bottom-outer.
 */
interface PlateStripesProps {
  colors: [string, string, string, string];
  stripeHeight: number;
}

export default function PlateStripes({ colors, stripeHeight }: PlateStripesProps) {
  const [topOuter, topInner, bottomInner, bottomOuter] = colors;
  const bar = (extra: React.CSSProperties, color: string): React.CSSProperties => ({
    position: 'absolute',
    left: 0,
    right: 0,
    height: `${stripeHeight}px`,
    backgroundColor: color,
    zIndex: 0,
    ...extra,
  });

  return (
    <>
      <div style={bar({ top: 0 }, topOuter)} />
      <div style={bar({ top: `${stripeHeight * 2}px` }, topInner)} />
      <div style={bar({ bottom: `${stripeHeight * 2}px` }, bottomInner)} />
      <div style={bar({ bottom: 0 }, bottomOuter)} />
    </>
  );
}
