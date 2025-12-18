'use client';

import React from 'react';
import { BaseCountryStrategy, PlateRenderOptions } from '../base';
import { FranceConfig, createDefaultVisuals } from '../../types';
import { registerCountry } from '../registry';
import EUBand from '../../components/bands/EUBand';

/**
 * France plate strategy.
 * Handles:
 * - Standard plates (AB-123-CD)
 * - EU band on left
 * - Region band on right with department number
 */
export class FranceStrategy extends BaseCountryStrategy<FranceConfig> {
  readonly code = 'F' as const;
  readonly flag = '🇫🇷';
  readonly hasEUBand = true;
  readonly hasRightBand = true;
  
  getDefaultConfig(): FranceConfig {
    return {
      country: 'F',
      visuals: createDefaultVisuals(),
      letters1: 'AB',
      numbers: '123',
      letters2: 'CD',
      department: '75',
      regionLogo: 'IDF',
    };
  }
  
  getDefaultColors() {
    return { fontColor: '#000000', backgroundColor: '#FFFFFF' };
  }
  
  renderPlateContent(
    config: FranceConfig,
    scale: number,
    options: PlateRenderOptions
  ): React.ReactNode {
    const { textStyle, isHovering, tilt, compressionRatio, contentRef } = options;
    const euBandWidth = 45 * scale;
    const rightBandWidth = 45 * scale;
    const contentPadding = 6 * scale;
    
    return (
      <>
        {/* EU Band (left) */}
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
          <EUBand scale={scale} countryCode="F" height="100%" borderRadius={5} />
        </div>
        
        {/* Content area */}
        <div 
          style={{ 
            position: 'absolute',
            left: `${euBandWidth}px`,
            right: `${rightBandWidth}px`,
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
              gap: `${4 * scale}px`,
              transform: compressionRatio < 1 ? `scaleX(${compressionRatio})` : undefined,
              transformOrigin: 'center',
              transformStyle: 'preserve-3d',
            }}
          >
            {/* First letters */}
            <span style={{ ...textStyle, transform: 'translateZ(15px)', transformStyle: 'preserve-3d' }}>
              {config.letters1}
            </span>
            
            {/* Separator */}
            <span style={{ ...textStyle, transform: 'translateZ(15px)', transformStyle: 'preserve-3d' }}>
              -
            </span>
            
            {/* Numbers */}
            <span style={{ ...textStyle, transform: 'translateZ(15px)', transformStyle: 'preserve-3d' }}>
              {config.numbers}
            </span>
            
            {/* Separator */}
            <span style={{ ...textStyle, transform: 'translateZ(15px)', transformStyle: 'preserve-3d' }}>
              -
            </span>
            
            {/* Second letters */}
            <span style={{ ...textStyle, transform: 'translateZ(15px)', transformStyle: 'preserve-3d' }}>
              {config.letters2}
            </span>
          </div>
        </div>
        
        {/* Right band with department */}
        <div style={{
          position: 'absolute',
          right: 0,
          top: 0,
          bottom: 0,
          width: `${rightBandWidth}px`,
          backgroundColor: '#003399',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          borderTopRightRadius: `${5 * scale}px`,
          borderBottomRightRadius: `${5 * scale}px`,
          zIndex: 2,
          transformStyle: 'preserve-3d',
        }}>
          {/* Region logo placeholder */}
          <div style={{
            width: `${30 * scale}px`,
            height: `${30 * scale}px`,
            marginBottom: `${4 * scale}px`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <span style={{
              fontSize: `${10 * scale}px`,
              color: '#FFFFFF',
              fontWeight: 'bold',
            }}>
              {config.regionLogo}
            </span>
          </div>
          
          {/* Department number */}
          <span style={{
            fontSize: `${16 * scale}px`,
            fontFamily: 'EuroPlate, sans-serif',
            color: '#FFFFFF',
            fontWeight: 'bold',
          }}>
            {config.department}
          </span>
          
          {/* Hover shine effect */}
          {isHovering && (
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: `radial-gradient(ellipse at ${50 + (tilt.rotateY * 3)}% ${50 + (tilt.rotateX * 3)}%, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0) 50%)`,
                pointerEvents: 'none',
                borderTopRightRadius: `${5 * scale}px`,
                borderBottomRightRadius: `${5 * scale}px`,
              }}
            />
          )}
        </div>
      </>
    );
  }
  
  renderFormFields(
    config: FranceConfig,
    onChange: (config: FranceConfig) => void,
    t: Record<string, string>
  ): React.ReactNode {
    return (
      <>
        {/* First Letters */}
        <div>
          <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
            {t.letters || 'Letters'} 1
          </label>
          <input
            type="text"
            value={config.letters1}
            onChange={(e) => onChange({ ...config, letters1: e.target.value.toUpperCase().slice(0, 2) })}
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
            onChange={(e) => onChange({ ...config, numbers: e.target.value.replace(/\D/g, '').slice(0, 3) })}
            className="modern-input"
            maxLength={3}
            placeholder="123"
          />
        </div>
        
        {/* Second Letters */}
        <div>
          <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
            {t.letters || 'Letters'} 2
          </label>
          <input
            type="text"
            value={config.letters2}
            onChange={(e) => onChange({ ...config, letters2: e.target.value.toUpperCase().slice(0, 2) })}
            className="modern-input"
            maxLength={2}
            placeholder="CD"
          />
        </div>
        
        {/* Department */}
        <div>
          <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
            Département
          </label>
          <input
            type="text"
            value={config.department}
            onChange={(e) => onChange({ ...config, department: e.target.value.slice(0, 3) })}
            className="modern-input"
            maxLength={3}
            placeholder="75"
          />
        </div>
        
        {/* Region Logo */}
        <div>
          <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
            Région
          </label>
          <input
            type="text"
            value={config.regionLogo}
            onChange={(e) => onChange({ ...config, regionLogo: e.target.value.toUpperCase().slice(0, 3) })}
            className="modern-input"
            maxLength={3}
            placeholder="IDF"
          />
        </div>
      </>
    );
  }
  
  serializeConfig(config: FranceConfig): URLSearchParams {
    const params = new URLSearchParams();
    params.set('l1', config.letters1);
    params.set('num', config.numbers);
    params.set('l2', config.letters2);
    params.set('dept', config.department);
    params.set('region', config.regionLogo);
    return params;
  }
  
  parseConfig(params: URLSearchParams): Partial<FranceConfig> {
    return {
      letters1: params.get('l1') || undefined,
      numbers: params.get('num') || undefined,
      letters2: params.get('l2') || undefined,
      department: params.get('dept') || undefined,
      regionLogo: params.get('region') || undefined,
    };
  }
  
  validateConfig(config: FranceConfig): string[] {
    const errors: string[] = [];
    if (config.letters1.length === 0) errors.push('First letters are required');
    if (config.numbers.length === 0) errors.push('Numbers are required');
    if (config.letters2.length === 0) errors.push('Second letters are required');
    return errors;
  }
  
  generateFilename(config: FranceConfig): string {
    return `${config.letters1}-${config.numbers}-${config.letters2}`;
  }
}

// Create and register the strategy
const franceStrategy = new FranceStrategy();
registerCountry(franceStrategy);

export default franceStrategy;
