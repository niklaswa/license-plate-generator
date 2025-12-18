'use client';

import React from 'react';
import { BaseCountryStrategy, PlateRenderOptions } from '../base';
import { GenericEUConfig, GenericEUCountry, COUNTRY_FLAGS, createDefaultVisuals } from '../../types';
import { registerCountry } from '../registry';
import EUBand from '../../components/bands/EUBand';

/**
 * Generic EU plate strategy for countries with simple letter/number format.
 * Supports: NL, B, E, P, PL, CZ, FIN, LT, LV, EST, SLO, HR, GR, RO, BG, IRL, M, L, CY
 */
export class GenericEUStrategy extends BaseCountryStrategy<GenericEUConfig> {
  readonly hasEUBand = true;
  readonly hasRightBand = false;
  
  constructor(
    readonly code: GenericEUCountry,
    readonly flag: string,
    private defaultLetters: string = 'AB',
    private defaultNumbers: string = '1234',
    private letterMaxLength: number = 3,
    private numberMaxLength: number = 4
  ) {
    super();
  }
  
  getDefaultConfig(): GenericEUConfig {
    return {
      country: this.code,
      visuals: createDefaultVisuals(),
      letters: this.defaultLetters,
      numbers: this.defaultNumbers,
      plateText: '',
    };
  }
  
  getDefaultColors() {
    // Special case for Netherlands - yellow background
    if (this.code === 'NL') {
      return { fontColor: '#000000', backgroundColor: '#FFD700' };
    }
    // Special case for Belgium - red border (handled in visuals)
    return { fontColor: '#000000', backgroundColor: '#FFFFFF' };
  }
  
  renderPlateContent(
    config: GenericEUConfig,
    scale: number,
    options: PlateRenderOptions
  ): React.ReactNode {
    const { textStyle, compressionRatio, contentRef } = options;
    const euBandWidth = 45 * scale;
    const contentPadding = 6 * scale;
    
    // Use plateText if provided, otherwise use letters + numbers format
    const displayText = config.plateText || `${config.letters}${'\u200A'}${config.numbers}`;
    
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
          <EUBand scale={scale} countryCode={this.code} height="100%" borderRadius={5} />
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
            <span style={{ ...textStyle, transform: 'translateZ(15px)', transformStyle: 'preserve-3d' }}>
              {displayText}
            </span>
          </div>
        </div>
      </>
    );
  }
  
  renderFormFields(
    config: GenericEUConfig,
    onChange: (config: GenericEUConfig) => void,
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
            onChange={(e) => onChange({ ...config, letters: e.target.value.toUpperCase().slice(0, this.letterMaxLength) })}
            className="modern-input"
            maxLength={this.letterMaxLength}
            placeholder={this.defaultLetters}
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
            onChange={(e) => onChange({ ...config, numbers: e.target.value.replace(/\D/g, '').slice(0, this.numberMaxLength) })}
            className="modern-input"
            maxLength={this.numberMaxLength}
            placeholder={this.defaultNumbers}
          />
        </div>
        
        {/* Free text option */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
            {t.plateText || 'Custom Text'} ({t.optional || 'optional'})
          </label>
          <input
            type="text"
            value={config.plateText || ''}
            onChange={(e) => onChange({ ...config, plateText: e.target.value.toUpperCase() })}
            className="modern-input"
            maxLength={10}
            placeholder={t.plateTextPlaceholder || 'Override with custom text'}
          />
        </div>
      </>
    );
  }
  
  serializeConfig(config: GenericEUConfig): URLSearchParams {
    const params = new URLSearchParams();
    params.set('letters', config.letters);
    params.set('numbers', config.numbers);
    if (config.plateText) params.set('text', config.plateText);
    return params;
  }
  
  parseConfig(params: URLSearchParams): Partial<GenericEUConfig> {
    return {
      letters: params.get('letters') || undefined,
      numbers: params.get('numbers') || undefined,
      plateText: params.get('text') || undefined,
    };
  }
  
  validateConfig(config: GenericEUConfig): string[] {
    const errors: string[] = [];
    if (!config.plateText && config.letters.length === 0) errors.push('Letters are required');
    return errors;
  }
  
  generateFilename(config: GenericEUConfig): string {
    return config.plateText || `${config.letters}${config.numbers}`;
  }
}

// Create and register strategies for all generic EU countries
const genericCountries: Array<{
  code: GenericEUCountry;
  letters: string;
  numbers: string;
  letterMax: number;
  numberMax: number;
}> = [
  { code: 'NL', letters: 'AB', numbers: '12', letterMax: 3, numberMax: 3 },
  { code: 'B', letters: '1', numbers: 'ABC', letterMax: 1, numberMax: 3 },
  { code: 'E', letters: '1234', numbers: 'ABC', letterMax: 4, numberMax: 3 },
  { code: 'P', letters: 'AB', numbers: '12', letterMax: 2, numberMax: 2 },
  { code: 'PL', letters: 'WA', numbers: '12345', letterMax: 3, numberMax: 5 },
  { code: 'CZ', letters: '1A1', numbers: '1234', letterMax: 3, numberMax: 4 },
  { code: 'FIN', letters: 'ABC', numbers: '123', letterMax: 3, numberMax: 3 },
  { code: 'LT', letters: 'ABC', numbers: '123', letterMax: 3, numberMax: 3 },
  { code: 'LV', letters: 'AB', numbers: '1234', letterMax: 2, numberMax: 4 },
  { code: 'EST', letters: '123', numbers: 'ABC', letterMax: 3, numberMax: 3 },
  { code: 'SLO', letters: 'LJ', numbers: '12-ABC', letterMax: 2, numberMax: 6 },
  { code: 'HR', letters: 'ZG', numbers: '1234-AB', letterMax: 2, numberMax: 7 },
  { code: 'GR', letters: 'AB', numbers: '1234', letterMax: 3, numberMax: 4 },
  { code: 'RO', letters: 'B', numbers: '12 ABC', letterMax: 2, numberMax: 6 },
  { code: 'BG', letters: 'CB', numbers: '1234 AB', letterMax: 2, numberMax: 7 },
  { code: 'IRL', letters: '12', numbers: 'D 12345', letterMax: 2, numberMax: 7 },
  { code: 'M', letters: 'ABC', numbers: '123', letterMax: 3, numberMax: 3 },
  { code: 'L', letters: 'AB', numbers: '1234', letterMax: 2, numberMax: 4 },
  { code: 'CY', letters: 'ABC', numbers: '123', letterMax: 3, numberMax: 3 },
];

// Export individual strategies
export const genericEUStrategies: Record<string, GenericEUStrategy> = {};

genericCountries.forEach(({ code, letters, numbers, letterMax, numberMax }) => {
  const flag = COUNTRY_FLAGS[code as keyof typeof COUNTRY_FLAGS] || '🏳️';
  const strategy = new GenericEUStrategy(code, flag, letters, numbers, letterMax, numberMax);
  genericEUStrategies[code] = strategy;
  registerCountry(strategy);
});

export default genericEUStrategies;
