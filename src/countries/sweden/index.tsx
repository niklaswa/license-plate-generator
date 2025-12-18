'use client';

import React from 'react';
import { BaseCountryStrategy, PlateRenderOptions } from '../base';
import { SwedenConfig, createDefaultVisuals } from '../../types';
import { registerCountry } from '../registry';
import EUBand from '../../components/bands/EUBand';

/**
 * Sweden plate strategy.
 * Handles:
 * - Standard plates (ABC 123)
 * - Swedish-specific Tratex font
 */
export class SwedenStrategy extends BaseCountryStrategy<SwedenConfig> {
  readonly code = 'S' as const;
  readonly flag = '🇸🇪';
  readonly hasEUBand = true;
  readonly hasRightBand = false;
  
  getDefaultConfig(): SwedenConfig {
    return {
      country: 'S',
      visuals: createDefaultVisuals(),
      letters: 'ABC',
      numbers: '123',
    };
  }
  
  getDefaultColors() {
    return { fontColor: '#000000', backgroundColor: '#FFFFFF' };
  }
  
  renderPlateContent(
    config: SwedenConfig,
    scale: number,
    options: PlateRenderOptions
  ): React.ReactNode {
    const { isHovering, tilt, compressionRatio, contentRef } = options;
    const euBandWidth = 45 * scale;
    const contentPadding = 6 * scale;
    const fontSize = 105 * scale;
    
    // Sweden uses Tratex font
    const swedishTextStyle: React.CSSProperties = {
      fontFamily: "'Tratex', 'EuroPlate', sans-serif",
      fontSize: `${fontSize}px`,
      fontWeight: 'normal',
      letterSpacing: `${3 * scale}px`,
      color: config.visuals.fontColor,
      textShadow: 'none',
      lineHeight: 1,
      whiteSpace: 'nowrap',
    };
    
    return (
      <>
        {/* EU Band */}
        <div style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: `${euBandWidth}px`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 2,
        }}>
          <EUBand scale={scale} countryCode="S" height="100%" borderRadius={5} />
        </div>
        
        {/* Content area */}
        <div 
          style={{ 
            position: 'absolute',
            left: `${euBandWidth}px`,
            right: 0,
            top: 0,
            bottom: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: `0 ${contentPadding}px`,
            transformStyle: 'preserve-3d',
          }}
        >
          <div
            ref={contentRef}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: `${12 * scale}px`,
              transform: compressionRatio < 1 ? `scaleX(${compressionRatio})` : undefined,
              transformOrigin: 'center',
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Letters */}
            <span style={{ ...swedishTextStyle, transform: 'translateZ(15px)', transformStyle: 'preserve-3d' }}>
              {config.letters}
            </span>
            
            {/* Numbers */}
            <span style={{ ...swedishTextStyle, transform: 'translateZ(15px)', transformStyle: 'preserve-3d' }}>
              {config.numbers}
            </span>
          </div>
        </div>
      </>
    );
  }
  
  renderFormFields(
    config: SwedenConfig,
    onChange: (config: SwedenConfig) => void,
    t: Record<string, string>
  ): React.ReactNode {
    return (
      <>
        {/* Letters */}
        <div>
          <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
            {t.letters || 'Letters'}
          </label>
          <input
            type="text"
            value={config.letters}
            onChange={(e) => onChange({ ...config, letters: e.target.value.toUpperCase().slice(0, 3) })}
            className="modern-input"
            maxLength={3}
            placeholder="ABC"
          />
        </div>
        
        {/* Numbers */}
        <div>
          <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
            {t.numbers || 'Numbers'}
          </label>
          <input
            type="text"
            value={config.numbers}
            onChange={(e) => onChange({ ...config, numbers: e.target.value.replace(/\D/g, '').slice(0, 3) })}
            className="modern-input"
            maxLength={3}
            placeholder="123"
          />
        </div>
      </>
    );
  }
  
  serializeConfig(config: SwedenConfig): URLSearchParams {
    const params = new URLSearchParams();
    params.set('letters', config.letters);
    params.set('numbers', config.numbers);
    return params;
  }
  
  parseConfig(params: URLSearchParams): Partial<SwedenConfig> {
    return {
      letters: params.get('letters') || undefined,
      numbers: params.get('numbers') || undefined,
    };
  }
  
  validateConfig(config: SwedenConfig): string[] {
    const errors: string[] = [];
    if (config.letters.length === 0) errors.push('Letters are required');
    if (config.numbers.length === 0) errors.push('Numbers are required');
    return errors;
  }
  
  generateFilename(config: SwedenConfig): string {
    return `${config.letters}${config.numbers}`;
  }
}

// Create and register the strategy
const swedenStrategy = new SwedenStrategy();
registerCountry(swedenStrategy);

export default swedenStrategy;
