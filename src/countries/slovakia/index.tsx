'use client';

import React from 'react';
import { BaseCountryStrategy, PlateRenderOptions } from '../base';
import { SlovakiaConfig, createDefaultVisuals } from '../../types';
import { registerCountry } from '../registry';
import EUBand from '../../components/bands/EUBand';
import SlovakCoatOfArms from '../../components/plaketten/SlovakCoatOfArms';

/**
 * Slovakia plate strategy.
 * Handles:
 * - Standard plates (BA 123AB)
 * - Slovak coat of arms
 */
export class SlovakiaStrategy extends BaseCountryStrategy<SlovakiaConfig> {
  readonly code = 'SK' as const;
  readonly flag = '🇸🇰';
  readonly hasEUBand = true;
  readonly hasRightBand = false;
  
  getDefaultConfig(): SlovakiaConfig {
    return {
      country: 'SK',
      visuals: createDefaultVisuals(),
      districtCode: 'BA',
      numbers: '123',
      letters: 'AB',
      showCoatOfArms: true,
    };
  }
  
  getDefaultColors() {
    return { fontColor: '#000000', backgroundColor: '#FFFFFF' };
  }
  
  renderPlateContent(
    config: SlovakiaConfig,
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
          <EUBand scale={scale} countryCode="SK" height="100%" borderRadius={5} />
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
              gap: `${6 * scale}px`,
              transform: compressionRatio < 1 ? `scaleX(${compressionRatio})` : undefined,
              transformOrigin: 'center',
              transformStyle: 'preserve-3d',
            }}
          >
            {/* District Code */}
            <span style={{ ...textStyle, transform: 'translateZ(15px)', transformStyle: 'preserve-3d' }}>
              {config.districtCode}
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
                <SlovakCoatOfArms 
                  scale={scale * 0.8} 
                  isHovering={isHovering} 
                  tilt={tilt} 
                />
              </div>
            )}
            
            {/* Numbers and letters */}
            <span style={{ ...textStyle, transform: 'translateZ(15px)', transformStyle: 'preserve-3d' }}>
              {config.numbers}{config.letters}
            </span>
          </div>
        </div>
      </>
    );
  }
  
  renderFormFields(
    config: SlovakiaConfig,
    onChange: (config: SlovakiaConfig) => void,
    t: Record<string, string>
  ): React.ReactNode {
    return (
      <>
        {/* District Code */}
        <div>
          <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
            {t.districtCode || 'District Code'}
          </label>
          <input
            type="text"
            value={config.districtCode}
            onChange={(e) => onChange({ ...config, districtCode: e.target.value.toUpperCase().slice(0, 2) })}
            className="modern-input"
            maxLength={2}
            placeholder="BA"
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
  
  serializeConfig(config: SlovakiaConfig): URLSearchParams {
    const params = new URLSearchParams();
    params.set('district', config.districtCode);
    params.set('numbers', config.numbers);
    params.set('letters', config.letters);
    if (!config.showCoatOfArms) params.set('coa', '0');
    return params;
  }
  
  parseConfig(params: URLSearchParams): Partial<SlovakiaConfig> {
    return {
      districtCode: params.get('district') || undefined,
      numbers: params.get('numbers') || undefined,
      letters: params.get('letters') || undefined,
      showCoatOfArms: params.get('coa') !== '0',
    };
  }
  
  validateConfig(config: SlovakiaConfig): string[] {
    const errors: string[] = [];
    if (config.districtCode.length === 0) errors.push('District code is required');
    return errors;
  }
  
  generateFilename(config: SlovakiaConfig): string {
    return `${config.districtCode}${config.numbers}${config.letters}`;
  }
}

// Create and register the strategy
const slovakiaStrategy = new SlovakiaStrategy();
registerCountry(slovakiaStrategy);

export default slovakiaStrategy;
