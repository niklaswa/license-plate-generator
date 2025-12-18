'use client';

import React from 'react';
import { BaseCountryStrategy, PlateRenderOptions } from '../base';
import { AustriaConfig, AustrianState, AUSTRIAN_STATE_NAMES, createDefaultVisuals } from '../../types';
import { registerCountry } from '../registry';
import EUBand from '../../components/bands/EUBand';
import CoatOfArms from '../../components/plaketten/CoatOfArms';
import AustrianStatePlakette from '../../components/plaketten/AustrianStatePlakette';

/**
 * Austria plate strategy.
 * Handles:
 * - Standard plates (W 12345 A)
 * - State coat of arms between city code and numbers
 */
export class AustriaStrategy extends BaseCountryStrategy<AustriaConfig> {
  readonly code = 'A' as const;
  readonly flag = '🇦🇹';
  readonly hasEUBand = true;
  readonly hasRightBand = false;
  
  getDefaultConfig(): AustriaConfig {
    return {
      country: 'A',
      visuals: createDefaultVisuals(),
      cityCode: 'W',
      numbers: '12345',
      endLetters: 'A',
      state: 'W',
    };
  }
  
  getDefaultColors() {
    return { fontColor: '#000000', backgroundColor: '#FFFFFF' };
  }
  
  renderPlateContent(
    config: AustriaConfig,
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
          <EUBand scale={scale} countryCode="A" height="100%" borderRadius={5} />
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
            {/* City code */}
            <span style={{ ...textStyle, transform: 'translateZ(15px)', transformStyle: 'preserve-3d' }}>
              {config.cityCode}
            </span>
            
            {/* State Coat of Arms */}
            <div
              style={{
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                flexShrink: 0,
                transform: compressionRatio < 1 ? `scaleX(${1 / compressionRatio})` : undefined,
                transformStyle: 'preserve-3d',
              }}
            >
              <AustrianStatePlakette 
                state={config.state} 
                scale={scale * 0.95} 
                isHovering={isHovering} 
                tilt={tilt} 
              />
            </div>
            
            {/* Numbers and end letters */}
            <span style={{ ...textStyle, transform: 'translateZ(15px)', transformStyle: 'preserve-3d' }}>
              {config.numbers}{'\u200A'}{config.endLetters}
            </span>
          </div>
        </div>
      </>
    );
  }
  
  renderFormFields(
    config: AustriaConfig,
    onChange: (config: AustriaConfig) => void,
    t: Record<string, string>
  ): React.ReactNode {
    return (
      <>
        {/* City Code */}
        <div>
          <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
            {t.cityCode || 'City Code'}
          </label>
          <input
            type="text"
            value={config.cityCode}
            onChange={(e) => onChange({ ...config, cityCode: e.target.value.toUpperCase().slice(0, 4) })}
            className="modern-input"
            maxLength={4}
            placeholder="W, G, L..."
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
        
        {/* End Letters */}
        <div>
          <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
            {t.letters || 'Letters'}
          </label>
          <input
            type="text"
            value={config.endLetters}
            onChange={(e) => onChange({ ...config, endLetters: e.target.value.toUpperCase().slice(0, 3) })}
            className="modern-input"
            maxLength={3}
            placeholder="A, AB..."
          />
        </div>
        
        {/* State Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
            {t.state || 'State'}
          </label>
          <select
            value={config.state}
            onChange={(e) => onChange({ ...config, state: e.target.value as AustrianState })}
            className="modern-select"
          >
            {Object.entries(AUSTRIAN_STATE_NAMES).map(([code, name]) => (
              <option key={code} value={code}>{name}</option>
            ))}
          </select>
        </div>
      </>
    );
  }
  
  serializeConfig(config: AustriaConfig): URLSearchParams {
    const params = new URLSearchParams();
    params.set('code', config.cityCode);
    params.set('numbers', config.numbers);
    params.set('letters', config.endLetters);
    params.set('state', config.state);
    return params;
  }
  
  parseConfig(params: URLSearchParams): Partial<AustriaConfig> {
    return {
      cityCode: params.get('code') || undefined,
      numbers: params.get('numbers') || undefined,
      endLetters: params.get('letters') || undefined,
      state: (params.get('state') as AustrianState) || undefined,
    };
  }
  
  validateConfig(config: AustriaConfig): string[] {
    const errors: string[] = [];
    if (config.cityCode.length === 0) errors.push('City code is required');
    if (config.cityCode.length > 4) errors.push('City code max 4 characters');
    if (config.numbers.length > 5) errors.push('Numbers max 5 digits');
    return errors;
  }
  
  generateFilename(config: AustriaConfig): string {
    return `${config.cityCode}${config.numbers}${config.endLetters}`;
  }
}

// Create and register the strategy
const austriaStrategy = new AustriaStrategy();
registerCountry(austriaStrategy);

export default austriaStrategy;
