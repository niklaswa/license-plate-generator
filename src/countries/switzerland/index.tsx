'use client';

import React from 'react';
import { BaseCountryStrategy, PlateRenderOptions } from '../base';
import { SwitzerlandConfig, SwissCanton, SWISS_CANTON_NAMES, createDefaultVisuals } from '../../types';
import { registerCountry } from '../registry';
import SwissCantonPlakette from '../../components/plaketten/SwissCantonPlakette';
import SwissCoatOfArms from '../../components/plaketten/SwissCoatOfArms';

/**
 * Switzerland plate strategy.
 * Handles:
 * - Standard plates (ZH 123456)
 * - Canton coat of arms on left
 * - Swiss national coat of arms on right
 */
export class SwitzerlandStrategy extends BaseCountryStrategy<SwitzerlandConfig> {
  readonly code = 'CH' as const;
  readonly flag = '🇨🇭';
  readonly hasEUBand = false;
  readonly hasRightBand = false;
  
  getDefaultConfig(): SwitzerlandConfig {
    return {
      country: 'CH',
      visuals: createDefaultVisuals(),
      canton: 'ZH',
      numbers: '123456',
    };
  }
  
  getDefaultColors() {
    return { fontColor: '#000000', backgroundColor: '#FFFFFF' };
  }
  
  renderPlateContent(
    config: SwitzerlandConfig,
    scale: number,
    options: PlateRenderOptions
  ): React.ReactNode {
    const { textStyle, isHovering, tilt, compressionRatio, contentRef } = options;
    const contentPadding = 6 * scale;
    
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
            {/* Canton Coat of Arms */}
            <div
              style={{
                flexShrink: 0,
                transform: compressionRatio < 1 ? `scaleX(${1 / compressionRatio})` : undefined,
                transformStyle: 'preserve-3d',
              }}
            >
              <SwissCantonPlakette 
                canton={config.canton} 
                scale={scale * 0.95} 
                isHovering={isHovering} 
                tilt={tilt} 
              />
            </div>
            
            {/* Canton code and numbers */}
            <span style={{ ...textStyle, transform: 'translateZ(15px)', transformStyle: 'preserve-3d' }}>
              {config.canton}{'\u200A'}{config.numbers}
            </span>
            
            {/* Swiss National Coat of Arms */}
            <div
              style={{
                flexShrink: 0,
                transform: compressionRatio < 1 ? `scaleX(${1 / compressionRatio})` : undefined,
                transformStyle: 'preserve-3d',
              }}
            >
              <SwissCoatOfArms 
                scale={scale * 0.95} 
                isHovering={isHovering} 
                tilt={tilt} 
              />
            </div>
          </div>
        </div>
      </>
    );
  }
  
  renderFormFields(
    config: SwitzerlandConfig,
    onChange: (config: SwitzerlandConfig) => void,
    t: Record<string, string>
  ): React.ReactNode {
    return (
      <>
        {/* Canton Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
            {t.canton || 'Canton'}
          </label>
          <select
            value={config.canton}
            onChange={(e) => onChange({ ...config, canton: e.target.value as SwissCanton })}
            className="modern-select"
          >
            {Object.entries(SWISS_CANTON_NAMES).map(([code, name]) => (
              <option key={code} value={code}>{code} - {name}</option>
            ))}
          </select>
        </div>
        
        {/* Numbers */}
        <div>
          <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
            {t.numbers || 'Numbers'}
          </label>
          <input
            type="text"
            value={config.numbers}
            onChange={(e) => onChange({ ...config, numbers: e.target.value.replace(/\D/g, '').slice(0, 6) })}
            className="modern-input"
            maxLength={6}
            placeholder="123456"
          />
        </div>
      </>
    );
  }
  
  serializeConfig(config: SwitzerlandConfig): URLSearchParams {
    const params = new URLSearchParams();
    params.set('canton', config.canton);
    params.set('numbers', config.numbers);
    return params;
  }
  
  parseConfig(params: URLSearchParams): Partial<SwitzerlandConfig> {
    return {
      canton: (params.get('canton') as SwissCanton) || undefined,
      numbers: params.get('numbers') || undefined,
    };
  }
  
  validateConfig(config: SwitzerlandConfig): string[] {
    const errors: string[] = [];
    if (config.numbers.length === 0) errors.push('Numbers are required');
    if (config.numbers.length > 6) errors.push('Numbers max 6 digits');
    return errors;
  }
  
  generateFilename(config: SwitzerlandConfig): string {
    return `${config.canton}${config.numbers}`;
  }
}

// Create and register the strategy
const switzerlandStrategy = new SwitzerlandStrategy();
registerCountry(switzerlandStrategy);

export default switzerlandStrategy;
