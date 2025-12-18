'use client';

import React, { forwardRef, useRef, useState, useEffect, useLayoutEffect, useCallback } from 'react';
import { PlateConfig, PlateDimensions } from '../../types';
import { getCountryStrategy, PlateRenderOptions } from '../../countries';
import { PlateFrame, getPlateStyles, getPlateTextStyle } from './PlateFrame';

export interface LicensePlateProps {
  config: PlateConfig;
  scale?: number;
}

/**
 * Get base plate dimensions for a country.
 * Most European plates are 520x110mm standard.
 */
function getBasePlateSize(config: PlateConfig): PlateDimensions {
  const country = config.country;
  
  // Country-specific dimensions
  switch (country) {
    case 'GB':
      // UK plates are wider
      return { width: 520, height: 111 };
    case 'DK':
      // Danish plates can vary
      return { width: 520, height: 110 };
    case 'S':
      // Swedish plates
      return { width: 520, height: 110 };
    default:
      // Standard EU plate
      return { width: 520, height: 110 };
  }
}

/**
 * Calculate compact width based on content.
 */
function calculateCompactWidth(config: PlateConfig): number {
  // This is a rough estimate - actual width is measured at runtime
  const strategy = getCountryStrategy(config.country);
  const hasEUBand = strategy?.hasEUBand ?? false;
  const hasRightBand = strategy?.hasRightBand ?? false;
  
  const baseWidth = 520;
  const euBandWidth = hasEUBand ? 45 : 0;
  const rightBandWidth = hasRightBand ? 45 : 0;
  
  // Estimate content width based on typical character count
  // This will be overridden by actual measurement
  return Math.max(200, euBandWidth + rightBandWidth + 100);
}

/**
 * Refactored LicensePlate component.
 * Uses strategy pattern for country-specific rendering.
 */
const LicensePlate = forwardRef<HTMLDivElement, LicensePlateProps>(
  ({ config, scale = 1 }, ref) => {
    const contentRef = useRef<HTMLDivElement>(null!);
    const plateRef = useRef<HTMLDivElement>(null);
    const [compressionRatio, setCompressionRatio] = useState(1);
    const [dynamicPlateWidth, setDynamicPlateWidth] = useState<number | null>(null);
    const [fontLoaded, setFontLoaded] = useState(false);
    const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
    const [isHovering, setIsHovering] = useState(false);
    
    // Get the country strategy
    const strategy = getCountryStrategy(config.country);
    
    // Mouse handlers for 3D tilt effect
    const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
      if (!plateRef.current) return;
      const rect = plateRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -15;
      const rotateY = ((x - centerX) / centerX) * 15;
      setTilt({ rotateX, rotateY });
    }, []);
    
    const handleMouseEnter = useCallback(() => setIsHovering(true), []);
    const handleMouseLeave = useCallback(() => {
      setIsHovering(false);
      setTilt({ rotateX: 0, rotateY: 0 });
    }, []);
    
    // Wait for fonts to load
    useEffect(() => {
      if (typeof document !== 'undefined' && document.fonts) {
        const fontPromises = [
          document.fonts.load('105px EuroPlate'),
          document.fonts.load('105px "Google Sans"'),
          document.fonts.load('105px Tratex'),
          document.fonts.load('105px UKNumberPlate'),
          document.fonts.load('600 105px MyriadPro')
        ];
        
        Promise.all(fontPromises).then(() => {
          setFontLoaded(true);
        });
        
        document.fonts.ready.then(() => {
          setFontLoaded(true);
        });
      } else {
        setTimeout(() => setFontLoaded(true), 100);
      }
    }, []);
    
    // Calculate dimensions
    const baseSize = getBasePlateSize(config);
    const plateHeight = baseSize.height * scale;
    const euBandWidth = 45 * scale;
    const borderWidth = 3 * scale;
    const contentPadding = 6 * scale;
    const standardWidth = baseSize.width * scale;
    const minCompactWidth = calculateCompactWidth(config) * scale;
    
    const isCompact = config.visuals.plateWidth === 'compact';
    const plateWidth = isCompact ? (dynamicPlateWidth || minCompactWidth) : standardWidth;
    
    // Get country-specific features
    const hasEUBand = strategy?.hasEUBand ?? false;
    const hasRightBand = strategy?.hasRightBand ?? false;
    
    // Calculate available width for content
    const effectiveEuBandWidth = hasEUBand ? euBandWidth : 0;
    const rightBandWidth = hasRightBand ? euBandWidth : 0;
    const availableWidth = plateWidth - effectiveEuBandWidth - rightBandWidth - (borderWidth * 2) - (contentPadding * 2);
    const minCompressionRatio = 0.65;
    
    // Content key for re-measurement
    const contentKey = JSON.stringify(config);
    
    // Measure content and calculate compression/width
    useLayoutEffect(() => {
      if (contentRef.current && fontLoaded) {
        const el = contentRef.current;
        const originalTransform = el.style.transform;
        
        el.style.transform = 'none';
        void el.offsetWidth;
        const contentWidth = el.scrollWidth;
        
        if (isCompact) {
          const requiredWidth = effectiveEuBandWidth + rightBandWidth + (borderWidth * 2) + (contentPadding * 2) + contentWidth;
          const maxWidth = standardWidth;
          
          if (requiredWidth <= maxWidth) {
            setDynamicPlateWidth(requiredWidth);
            setCompressionRatio(1);
          } else {
            setDynamicPlateWidth(maxWidth);
            const ratio = Math.max(minCompressionRatio, availableWidth / contentWidth);
            setCompressionRatio(ratio);
          }
        } else {
          if (contentWidth > availableWidth) {
            const ratio = Math.max(minCompressionRatio, availableWidth / contentWidth);
            setCompressionRatio(ratio);
          } else {
            setCompressionRatio(1);
          }
        }
        
        el.style.transform = originalTransform;
      }
    }, [contentKey, fontLoaded, isCompact, availableWidth, standardWidth, effectiveEuBandWidth, rightBandWidth, borderWidth, contentPadding, minCompressionRatio]);
    
    // Get plate styles
    const styles = getPlateStyles(config.visuals.plateStyle, scale);
    const textStyle = getPlateTextStyle(config.visuals, scale);
    
    // Build render options for strategy
    const renderOptions: PlateRenderOptions = {
      textStyle,
      tilt,
      isHovering,
      compressionRatio,
      contentRef,
    };
    
    // Get background color based on country features
    const plateBgColor = config.visuals.backgroundColor;
    const borderColor = config.country === 'DK' || config.country === 'B' 
      ? '#C8102E' 
      : config.country === 'A' 
        ? 'transparent' 
        : styles.borderColor;
    
    // Red stripe height for Austria
    const redStripeHeight = 2 * scale;
    const hasRedStripes = config.country === 'A';
    
    return (
      <div
        ref={ref}
        style={{
          perspective: '1000px',
          display: 'inline-block',
          opacity: fontLoaded ? 1 : 0,
          transition: 'opacity 0.2s ease-in-out',
        }}
      >
        <div
          ref={plateRef}
          onMouseMove={handleMouseMove}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          style={{
            position: 'relative',
            width: `${plateWidth}px`,
            height: `${plateHeight}px`,
            backgroundColor: plateBgColor,
            borderRadius: `${5 * scale}px`,
            border: `${borderWidth}px solid ${borderColor}`,
            boxShadow: isHovering 
              ? `
                ${-tilt.rotateY * 3}px ${tilt.rotateX * 3}px ${30 * scale}px rgba(0,0,0,0.4),
                ${-tilt.rotateY * 1.5}px ${tilt.rotateX * 1.5}px ${15 * scale}px rgba(0,0,0,0.2),
                ${-tilt.rotateY * 0.5}px ${tilt.rotateX * 0.5}px ${5 * scale}px rgba(0,0,0,0.15)
              `
              : `0px 4px 8px rgba(0,0,0,0.1)`,
            overflow: 'hidden',
            transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
            transition: isHovering ? 'none' : 'transform 0.5s ease-out, box-shadow 0.3s ease-out',
            transformStyle: 'preserve-3d',
            willChange: 'transform',
          }}
        >
          {/* Red stripes for Austria */}
          {hasRedStripes && (
            <>
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: `${redStripeHeight}px`,
                backgroundColor: '#C8102E',
                zIndex: 3,
              }} />
              <div style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: `${redStripeHeight}px`,
                backgroundColor: '#C8102E',
                zIndex: 3,
              }} />
            </>
          )}
          
          {/* Render country-specific content */}
          {strategy?.renderPlateContent(config, scale, renderOptions)}
          
          {/* Hover shine effect */}
          {isHovering && (
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: `radial-gradient(ellipse at ${50 + (tilt.rotateY * 3)}% ${50 + (tilt.rotateX * 3)}%, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0) 60%)`,
                pointerEvents: 'none',
                zIndex: 10,
                borderRadius: `${5 * scale}px`,
              }}
            />
          )}
        </div>
      </div>
    );
  }
);

LicensePlate.displayName = 'LicensePlate';

export default LicensePlate;
