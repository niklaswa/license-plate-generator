'use client';

import React from 'react';
import { BaseCountryStrategy, PlateRenderOptions } from '../base';
import { LiechtensteinConfig, createDefaultVisuals } from '../../types';
import { registerCountry } from '../registry';
import LiechtensteinCoatOfArms from '../../components/plaketten/LiechtensteinCoatOfArms';

/**
 * Liechtenstein plate strategy.
 * Handles:
 * - Standard plates (FL 12345)
 * - Liechtenstein coat of arms
 * - Black text on white background
 */
export class LiechtensteinStrategy extends BaseCountryStrategy<LiechtensteinConfig> {
  readonly code = 'FL' as const;
  readonly flag = '🇱🇮';
  readonly hasEUBand = false;
  readonly hasRightBand = false;
  
  getDefaultConfig(): LiechtensteinConfig {
    return {
      country: 'FL',
      visuals: createDefaultVisuals(),
      letters: 'FL',
      numbers: '12345',
    };
  }
  
  getDefaultColors() {
    return { fontColor: '#FFFFFF', backgroundColor: '#000000' };
  }
  
  renderPlateContent(
    config: LiechtensteinConfig,
    scale: number,
    options: PlateRenderOptions
  ): React.ReactNode {
    const { textStyle, isHovering, tilt, compressionRatio, contentRef } = options;
    const contentPadding = 10 * scale;
    
    return (
      <>
        {/* Content area */}
        <div 
          style={{ 
            position: 'absolute',
            left: 0,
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
              gap: `${8 * scale}px`,
              transform: compressionRatio < 1 ? `scaleX(${compressionRatio})` : undefined,
              transformOrigin: 'center',
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Coat of Arms */}
            <div
              style={{
                flexShrink: 0,
                transform: compressionRatio < 1 ? `scaleX(${1 / compressionRatio})` : undefined,
                transformStyle: 'preserve-3d',
              }}
            >
              <LiechtensteinCoatOfArms 
                scale={scale * 0.95} 
                isHovering={isHovering} 
                tilt={tilt} 
              />
            </div>
            
            {/* Letters */}
            <span style={{ ...textStyle, transform: 'translateZ(15px)', transformStyle: 'preserve-3d' }}>
              {config.letters}
            </span>
            
            {/* Numbers */}
            <span style={{ ...textStyle, transform: 'translateZ(15px)', transformStyle: 'preserve-3d' }}>
              {config.numbers}
            </span>
          </div>
        </div>
      </>
    );
  }
  
  renderFormFields(
    config: LiechtensteinConfig,
    onChange: (config: LiechtensteinConfig) => void,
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
            onChange={(e) => onChange({ ...config, letters: e.target.value.toUpperCase().slice(0, 2) })}
            className="modern-input"
            maxLength={2}
            placeholder="FL"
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
            onChange={(e) => onChange({ ...config, numbers: e.target.value.replace(/\D/g, '').slice(0, 5) })}
            className="modern-input"
            maxLength={5}
            placeholder="12345"
          />
        </div>
      </>
    );
  }
  
  serializeConfig(config: LiechtensteinConfig): URLSearchParams {
    const params = new URLSearchParams();
    params.set('letters', config.letters);
    params.set('numbers', config.numbers);
    return params;
  }
  
  parseConfig(params: URLSearchParams): Partial<LiechtensteinConfig> {
    return {
      letters: params.get('letters') || undefined,
      numbers: params.get('numbers') || undefined,
    };
  }
  
  validateConfig(config: LiechtensteinConfig): string[] {
    const errors: string[] = [];
    if (config.letters.length === 0) errors.push('Letters are required');
    if (config.numbers.length === 0) errors.push('Numbers are required');
    return errors;
  }
  
  generateFilename(config: LiechtensteinConfig): string {
    return `${config.letters}${config.numbers}`;
  }
}

// Create and register the strategy
const liechtensteinStrategy = new LiechtensteinStrategy();
registerCountry(liechtensteinStrategy);

export default liechtensteinStrategy;
