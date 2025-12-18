'use client';

import React from 'react';
import { BaseCountryStrategy, PlateRenderOptions } from '../base';
import { HungaryConfig, createDefaultVisuals } from '../../types';
import { registerCountry } from '../registry';
import EUBand from '../../components/bands/EUBand';
import HungarianCoatOfArms from '../../components/plaketten/HungarianCoatOfArms';

/**
 * Hungary plate strategy.
 * Handles:
 * - Standard plates (ABC-123)
 * - Hungarian coat of arms
 */
export class HungaryStrategy extends BaseCountryStrategy<HungaryConfig> {
  readonly code = 'H' as const;
  readonly flag = '🇭🇺';
  readonly hasEUBand = true;
  readonly hasRightBand = false;
  
  getDefaultConfig(): HungaryConfig {
    return {
      country: 'H',
      visuals: createDefaultVisuals(),
      letters: 'ABC',
      numbers: '123',
      showCoatOfArms: true,
    };
  }
  
  getDefaultColors() {
    return { fontColor: '#000000', backgroundColor: '#FFFFFF' };
  }
  
  renderPlateContent(
    config: HungaryConfig,
    scale: number,
    options: PlateRenderOptions
  ): React.ReactNode {
    const { textStyle, isHovering, tilt, compressionRatio, contentRef } = options;
    const euBandWidth = 45 * scale;
    const contentPadding = 6 * scale;
    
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
          <EUBand scale={scale} countryCode="H" height="100%" borderRadius={5} />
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
            
            {/* Coat of Arms */}
            {config.showCoatOfArms && (
              <div
                style={{
                  flexShrink: 0,
                  transform: compressionRatio < 1 ? `scaleX(${1 / compressionRatio})` : undefined,
                  transformStyle: 'preserve-3d',
                }}
              >
                <HungarianCoatOfArms 
                  scale={scale * 0.8} 
                  isHovering={isHovering} 
                  tilt={tilt} 
                />
              </div>
            )}
            
            {/* Separator dash */}
            <span style={{ ...textStyle, transform: 'translateZ(15px)', transformStyle: 'preserve-3d' }}>
              -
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
    config: HungaryConfig,
    onChange: (config: HungaryConfig) => void,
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
        
        {/* Show Coat of Arms */}
        <div className="flex items-center">
          <label className="flex items-center gap-3 text-gray-700 dark:text-gray-300 cursor-pointer group">
            <input
              type="checkbox"
              checked={config.showCoatOfArms}
              onChange={(e) => onChange({ ...config, showCoatOfArms: e.target.checked })}
              className="w-5 h-5 rounded-lg text-purple-600 focus:ring-purple-500 border-gray-300 dark:border-gray-600 transition-all"
            />
            <span className="group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
              {t.showCoatOfArms || 'Show Coat of Arms'}
            </span>
          </label>
        </div>
      </>
    );
  }
  
  serializeConfig(config: HungaryConfig): URLSearchParams {
    const params = new URLSearchParams();
    params.set('letters', config.letters);
    params.set('numbers', config.numbers);
    if (!config.showCoatOfArms) params.set('coa', '0');
    return params;
  }
  
  parseConfig(params: URLSearchParams): Partial<HungaryConfig> {
    return {
      letters: params.get('letters') || undefined,
      numbers: params.get('numbers') || undefined,
      showCoatOfArms: params.get('coa') !== '0',
    };
  }
  
  validateConfig(config: HungaryConfig): string[] {
    const errors: string[] = [];
    if (config.letters.length === 0) errors.push('Letters are required');
    if (config.numbers.length === 0) errors.push('Numbers are required');
    return errors;
  }
  
  generateFilename(config: HungaryConfig): string {
    return `${config.letters}${config.numbers}`;
  }
}

// Create and register the strategy
const hungaryStrategy = new HungaryStrategy();
registerCountry(hungaryStrategy);

export default hungaryStrategy;
