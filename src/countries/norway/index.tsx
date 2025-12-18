'use client';

import React from 'react';
import { BaseCountryStrategy, PlateRenderOptions } from '../base';
import { NorwayConfig, createDefaultVisuals } from '../../types';
import { registerCountry } from '../registry';
import NorwayBand from '../../components/bands/NorwayBand';

/**
 * Norway plate strategy.
 * Handles:
 * - Standard plates (AB 12345)
 * - Electric vehicles (EV prefixes)
 * - Norwegian flag band
 */
export class NorwayStrategy extends BaseCountryStrategy<NorwayConfig> {
  readonly code = 'N' as const;
  readonly flag = '🇳🇴';
  readonly hasEUBand = false;
  readonly hasRightBand = false;
  
  getDefaultConfig(): NorwayConfig {
    return {
      country: 'N',
      visuals: createDefaultVisuals(),
      letters: 'AB',
      numbers: '12345',
      isEV: false,
    };
  }
  
  getDefaultColors() {
    return { fontColor: '#000000', backgroundColor: '#FFFFFF' };
  }
  
  renderPlateContent(
    config: NorwayConfig,
    scale: number,
    options: PlateRenderOptions
  ): React.ReactNode {
    const { textStyle, isHovering, tilt, compressionRatio, contentRef } = options;
    const bandWidth = 45 * scale;
    const contentPadding = 6 * scale;
    
    return (
      <>
        {/* Norway Band */}
        <div style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: `${bandWidth}px`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 2,
        }}>
          <NorwayBand 
            scale={scale} 
            height="100%" 
            borderRadius={5}
            isHovering={isHovering}
            tilt={tilt}
          />
        </div>
        
        {/* Content area */}
        <div 
          style={{ 
            position: 'absolute',
            left: `${bandWidth}px`,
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
    config: NorwayConfig,
    onChange: (config: NorwayConfig) => void,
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
            placeholder="AB"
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
        
        {/* EV Option */}
        <div className="flex items-center">
          <label className="flex items-center gap-3 text-gray-700 dark:text-gray-300 cursor-pointer group">
            <input
              type="checkbox"
              checked={config.isEV}
              onChange={(e) => onChange({ ...config, isEV: e.target.checked })}
              className="w-5 h-5 rounded-lg text-purple-600 focus:ring-purple-500 border-gray-300 dark:border-gray-600 transition-all"
            />
            <span className="group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
              {t.electricVehicle || 'Electric Vehicle'}
            </span>
          </label>
        </div>
      </>
    );
  }
  
  serializeConfig(config: NorwayConfig): URLSearchParams {
    const params = new URLSearchParams();
    params.set('letters', config.letters);
    params.set('numbers', config.numbers);
    if (config.isEV) params.set('ev', '1');
    return params;
  }
  
  parseConfig(params: URLSearchParams): Partial<NorwayConfig> {
    return {
      letters: params.get('letters') || undefined,
      numbers: params.get('numbers') || undefined,
      isEV: params.get('ev') === '1',
    };
  }
  
  validateConfig(config: NorwayConfig): string[] {
    const errors: string[] = [];
    if (config.letters.length === 0) errors.push('Letters are required');
    if (config.numbers.length === 0) errors.push('Numbers are required');
    return errors;
  }
  
  generateFilename(config: NorwayConfig): string {
    return `${config.letters}${config.numbers}`;
  }
}

// Create and register the strategy
const norwayStrategy = new NorwayStrategy();
registerCountry(norwayStrategy);

export default norwayStrategy;
