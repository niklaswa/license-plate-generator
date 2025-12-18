'use client';

import React from 'react';
import { BaseCountryStrategy, PlateRenderOptions } from '../base';
import { ItalyConfig, createDefaultVisuals } from '../../types';
import { registerCountry } from '../registry';
import EUBand from '../../components/bands/EUBand';

/**
 * Italy plate strategy.
 * Handles:
 * - Standard plates (AB 123 CD)
 * - EU band on left
 * - Province band on right
 */
export class ItalyStrategy extends BaseCountryStrategy<ItalyConfig> {
  readonly code = 'I' as const;
  readonly flag = '🇮🇹';
  readonly hasEUBand = true;
  readonly hasRightBand = true;
  
  getDefaultConfig(): ItalyConfig {
    return {
      country: 'I',
      visuals: createDefaultVisuals(),
      letters1: 'AB',
      numbers: '123',
      letters2: 'CD',
      province: 'RM',
      year: new Date().getFullYear().toString().slice(-2),
    };
  }
  
  getDefaultColors() {
    return { fontColor: '#000000', backgroundColor: '#FFFFFF' };
  }
  
  renderPlateContent(
    config: ItalyConfig,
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
          <EUBand scale={scale} countryCode="I" height="100%" borderRadius={5} />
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
              gap: `${8 * scale}px`,
              transform: compressionRatio < 1 ? `scaleX(${compressionRatio})` : undefined,
              transformOrigin: 'center',
              transformStyle: 'preserve-3d',
            }}
          >
            {/* First letters */}
            <span style={{ ...textStyle, transform: 'translateZ(15px)', transformStyle: 'preserve-3d' }}>
              {config.letters1}
            </span>
            
            {/* Numbers */}
            <span style={{ ...textStyle, transform: 'translateZ(15px)', transformStyle: 'preserve-3d' }}>
              {config.numbers}
            </span>
            
            {/* Second letters */}
            <span style={{ ...textStyle, transform: 'translateZ(15px)', transformStyle: 'preserve-3d' }}>
              {config.letters2}
            </span>
          </div>
        </div>
        
        {/* Right band with province */}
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
          {/* Italian flag circle */}
          <div style={{
            width: `${22 * scale}px`,
            height: `${22 * scale}px`,
            borderRadius: '50%',
            overflow: 'hidden',
            display: 'flex',
            marginBottom: `${4 * scale}px`,
          }}>
            <div style={{ flex: 1, backgroundColor: '#009246' }} />
            <div style={{ flex: 1, backgroundColor: '#FFFFFF' }} />
            <div style={{ flex: 1, backgroundColor: '#CE2B37' }} />
          </div>
          
          {/* Province code */}
          <span style={{
            fontSize: `${14 * scale}px`,
            fontFamily: 'EuroPlate, sans-serif',
            color: '#FFFFFF',
            fontWeight: 'bold',
          }}>
            {config.province}
          </span>
          
          {/* Year */}
          <span style={{
            fontSize: `${10 * scale}px`,
            fontFamily: 'EuroPlate, sans-serif',
            color: '#FFD700',
            fontWeight: 'bold',
            marginTop: `${2 * scale}px`,
          }}>
            {config.year}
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
    config: ItalyConfig,
    onChange: (config: ItalyConfig) => void,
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
        
        {/* Province */}
        <div>
          <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
            Provincia
          </label>
          <input
            type="text"
            value={config.province}
            onChange={(e) => onChange({ ...config, province: e.target.value.toUpperCase().slice(0, 2) })}
            className="modern-input"
            maxLength={2}
            placeholder="RM"
          />
        </div>
        
        {/* Year */}
        <div>
          <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
            Anno
          </label>
          <input
            type="text"
            value={config.year}
            onChange={(e) => onChange({ ...config, year: e.target.value.replace(/\D/g, '').slice(0, 2) })}
            className="modern-input"
            maxLength={2}
            placeholder="24"
          />
        </div>
      </>
    );
  }
  
  serializeConfig(config: ItalyConfig): URLSearchParams {
    const params = new URLSearchParams();
    params.set('l1', config.letters1);
    params.set('num', config.numbers);
    params.set('l2', config.letters2);
    params.set('prov', config.province);
    params.set('year', config.year);
    return params;
  }
  
  parseConfig(params: URLSearchParams): Partial<ItalyConfig> {
    return {
      letters1: params.get('l1') || undefined,
      numbers: params.get('num') || undefined,
      letters2: params.get('l2') || undefined,
      province: params.get('prov') || undefined,
      year: params.get('year') || undefined,
    };
  }
  
  validateConfig(config: ItalyConfig): string[] {
    const errors: string[] = [];
    if (config.letters1.length === 0) errors.push('First letters are required');
    if (config.numbers.length === 0) errors.push('Numbers are required');
    if (config.letters2.length === 0) errors.push('Second letters are required');
    return errors;
  }
  
  generateFilename(config: ItalyConfig): string {
    return `${config.letters1}${config.numbers}${config.letters2}`;
  }
}

// Create and register the strategy
const italyStrategy = new ItalyStrategy();
registerCountry(italyStrategy);

export default italyStrategy;
