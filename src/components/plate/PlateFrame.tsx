'use client';

import React, { forwardRef, useState, useRef } from 'react';
import { PlateVisuals, PlateDimensions, PlateStyle } from '../../types';

interface PlateFrameProps {
  dimensions: PlateDimensions;
  visuals: PlateVisuals;
  scale: number;
  borderColor?: string;
  framePadding?: number;
  children: React.ReactNode;
  className?: string;
}

/**
 * Shared plate frame component.
 * Handles:
 * - Outer border/padding
 * - 3D tilt effect on hover
 * - Background color
 * - Shadow effects
 */
export const PlateFrame = forwardRef<HTMLDivElement, PlateFrameProps>(
  ({ dimensions, visuals, scale, borderColor = '#000', framePadding = 0, children, className }, ref) => {
    const plateRef = useRef<HTMLDivElement>(null);
    const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
    const [isHovering, setIsHovering] = useState(false);
    
    const styles = getPlateStyles(visuals.plateStyle, scale);
    const borderWidth = 3 * scale;
    const whiteBorderWidth = styles.is3D ? 0 : 1.5 * scale;
    
    // Handle mouse move for 3D tilt effect
    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
      if (!plateRef.current) return;
      const rect = plateRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -15;
      const rotateY = ((x - centerX) / centerX) * 15;
      setTilt({ rotateX, rotateY });
    };
    
    const handleMouseEnter = () => setIsHovering(true);
    const handleMouseLeave = () => {
      setIsHovering(false);
      setTilt({ rotateX: 0, rotateY: 0 });
    };
    
    return (
      <div
        ref={ref}
        className={className}
        style={{
          perspective: '1500px',
          display: 'inline-block',
          flexShrink: 0,
          flexGrow: 0,
        }}
      >
        <div
          ref={plateRef}
          onMouseMove={handleMouseMove}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          style={{
            display: 'inline-block',
            padding: `${whiteBorderWidth}px`,
            backgroundColor: styles.is3D ? 'transparent' : '#fff',
            borderRadius: `${10 * scale}px`,
            transform: `
              rotateX(${tilt.rotateX}deg) 
              rotateY(${tilt.rotateY}deg)
              translateZ(${isHovering ? 30 * scale : 0}px)
            `,
            transition: isHovering ? 'transform 0.15s ease-out' : 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
            transformStyle: 'preserve-3d',
            boxShadow: isHovering 
              ? `
                ${-tilt.rotateY * 3}px ${tilt.rotateX * 3}px ${30 * scale}px rgba(0,0,0,0.4),
                ${-tilt.rotateY * 1.5}px ${tilt.rotateX * 1.5}px ${15 * scale}px rgba(0,0,0,0.2),
                ${-tilt.rotateY * 0.5}px ${tilt.rotateX * 0.5}px ${5 * scale}px rgba(0,0,0,0.15)
              `
              : `0px 4px 8px rgba(0,0,0,0.1)`,
          }}
        >
          <div
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              width: `${dimensions.width * scale}px`,
              height: `${dimensions.height * scale}px`,
              backgroundColor: visuals.backgroundColor,
              border: `${borderWidth}px solid ${borderColor}`,
              borderRadius: `${8 * scale}px`,
              padding: `${framePadding}px`,
              transformStyle: 'preserve-3d',
              overflow: 'hidden',
            }}
          >
            {/* Pass tilt and hover state to children via context or cloneElement */}
            {React.Children.map(children, child => {
              if (React.isValidElement(child)) {
                return React.cloneElement(child as React.ReactElement<PlateContentChildProps>, {
                  tilt,
                  isHovering,
                });
              }
              return child;
            })}
          </div>
        </div>
      </div>
    );
  }
);

PlateFrame.displayName = 'PlateFrame';

// Props that PlateFrame passes to its children
export interface PlateContentChildProps {
  tilt?: { rotateX: number; rotateY: number };
  isHovering?: boolean;
}

/**
 * Get plate styles based on style type.
 */
export function getPlateStyles(style: PlateStyle, scale: number) {
  const is3D = style !== 'normal';
  const isGlossy = style.includes('glossy');
  const isCarbon = style.includes('carbon');
  const isBlack = style.includes('black');
  
  const borderColor = '#000';
  
  const textShadow = is3D 
    ? isGlossy
      ? `
        ${-1 * scale}px ${-1 * scale}px ${0}px rgba(255,255,255,0.6),
        ${-0.5 * scale}px ${-0.5 * scale}px ${0}px rgba(255,255,255,0.4),
        ${0.5 * scale}px ${0.5 * scale}px ${0}px rgba(0,0,0,0.3),
        ${1 * scale}px ${1 * scale}px ${0}px rgba(0,0,0,0.4),
        ${2 * scale}px ${2 * scale}px ${0}px rgba(0,0,0,0.3),
        ${3 * scale}px ${3 * scale}px ${1 * scale}px rgba(0,0,0,0.2)
      `
      : `
        ${1 * scale}px ${1 * scale}px ${0}px rgba(0,0,0,0.5),
        ${2 * scale}px ${2 * scale}px ${0}px rgba(0,0,0,0.4),
        ${3 * scale}px ${3 * scale}px ${0}px rgba(0,0,0,0.3)
      `
    : 'none';
  
  return { borderColor, textShadow, is3D, isGlossy, isCarbon, isBlack };
}

/**
 * Get text styles for plate text.
 */
export function getPlateTextStyle(
  visuals: PlateVisuals,
  scale: number,
  fontFamily: string = 'EuroPlate, sans-serif',
  fontSize: number = 105
): React.CSSProperties {
  const styles = getPlateStyles(visuals.plateStyle, scale);
  const scaledFontSize = fontSize * scale;
  const letterSpacing = 2 * scale;
  
  const baseStyle: React.CSSProperties = {
    fontSize: `${scaledFontSize}px`,
    fontWeight: 'normal',
    letterSpacing: `${letterSpacing}px`,
    whiteSpace: 'nowrap',
    fontFamily,
  };
  
  if (styles.isCarbon) {
    const patternSize = 8 * scale;
    const lineSize = 2 * scale;
    const halfPattern = patternSize / 2;
    
    return {
      ...baseStyle,
      color: 'transparent',
      backgroundImage: styles.isGlossy 
        ? `
          linear-gradient(
            150deg,
            rgba(255,255,255,0.5) 0%,
            rgba(255,255,255,0.2) 20%,
            transparent 40%,
            transparent 60%,
            rgba(255,255,255,0.15) 80%,
            rgba(255,255,255,0.35) 100%
          ),
          linear-gradient(27deg, #151515 ${lineSize}px, transparent ${lineSize}px),
          linear-gradient(207deg, #151515 ${lineSize}px, transparent ${lineSize}px),
          linear-gradient(27deg, #222 ${lineSize}px, transparent ${lineSize}px),
          linear-gradient(207deg, #222 ${lineSize}px, transparent ${lineSize}px),
          linear-gradient(90deg, #1b1b1b ${halfPattern}px, transparent ${halfPattern}px),
          linear-gradient(#1d1d1d 25%, #1a1a1a 25%, #1a1a1a 50%, transparent 50%, transparent 75%, #242424 75%, #242424)
        `
        : `
          linear-gradient(27deg, #0a0a0a ${lineSize}px, transparent ${lineSize}px),
          linear-gradient(207deg, #0a0a0a ${lineSize}px, transparent ${lineSize}px),
          linear-gradient(27deg, #151515 ${lineSize}px, transparent ${lineSize}px),
          linear-gradient(207deg, #151515 ${lineSize}px, transparent ${lineSize}px),
          linear-gradient(90deg, #0e0e0e ${halfPattern}px, transparent ${halfPattern}px),
          linear-gradient(#0f0f0f 25%, #0a0a0a 25%, #0a0a0a 50%, transparent 50%, transparent 75%, #121212 75%, #121212)
        `,
      backgroundSize: styles.isGlossy 
        ? `100% 100%, ${patternSize}px ${patternSize}px, ${patternSize}px ${patternSize}px, ${patternSize}px ${patternSize}px, ${patternSize}px ${patternSize}px, ${patternSize}px ${patternSize}px, ${patternSize}px ${patternSize}px`
        : `${patternSize}px ${patternSize}px, ${patternSize}px ${patternSize}px, ${patternSize}px ${patternSize}px, ${patternSize}px ${patternSize}px, ${patternSize}px ${patternSize}px, ${patternSize}px ${patternSize}px`,
      backgroundPosition: styles.isGlossy
        ? `0 0, 0 ${lineSize}px, ${halfPattern}px 0px, 0px ${halfPattern}px, ${halfPattern}px ${lineSize}px, 0 0, 0 0`
        : `0 ${lineSize}px, ${halfPattern}px 0px, 0px ${halfPattern}px, ${halfPattern}px ${lineSize}px, 0 0, 0 0`,
      backgroundColor: styles.isGlossy ? '#131313' : '#080808',
      backgroundClip: 'text',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      filter: `drop-shadow(${1 * scale}px ${1 * scale}px 0 rgba(80,80,80,0.5)) drop-shadow(${-0.5 * scale}px ${-0.5 * scale}px 0 rgba(0,0,0,0.8))`,
    };
  }
  
  return {
    ...baseStyle,
    color: visuals.fontColor,
    textShadow: styles.textShadow,
  };
}

export default PlateFrame;
