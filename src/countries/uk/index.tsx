'use client';

import React from 'react';
import { BaseCountryStrategy, PlateRenderOptions } from '../base';
import { UKConfig, createDefaultVisuals } from '../../types';
import { registerCountry } from '../registry';
import UKBand from '../../components/bands/UKBand';

/**
 * UK plate strategy.
 * Handles:
 * - Standard UK plates (AB12 CDE)
 * - Yellow/white background (rear/front)
 * - UK band on left
 */
export class UKStrategy extends BaseCountryStrategy<UKConfig> {
  readonly code = 'GB' as const;
  readonly flag = '🇬🇧';
  readonly hasEUBand = false;
  readonly hasRightBand = false;
  
  getDefaultConfig(): UKConfig {
    return {
      country: 'GB',
      visuals: {
        ...createDefaultVisuals(),
        fontColor: '#000000',
        backgroundColor: '#FFD700',
        borderColor: '#000000',
        borderWidth: 2,
      },
      letters: 'AB12',
      numbers: 'CDE',
      platePosition: 'rear',
      showSideBand: true,
      sideBandStyle: 'gb',
    };
  }
  
  getDefaultColors() {
    return { fontColor: '#000000', backgroundColor: '#FFD700' };
  }
  
  renderPlateContent(
    config: UKConfig,
    scale: number,
    options: PlateRenderOptions
  ): React.ReactNode {
    const { isHovering, tilt, compressionRatio, contentRef } = options;
    const sideBandWidth = config.showSideBand ? 40 * scale : 0;
    const contentPadding = 10 * scale;
    const fontSize = 70 * scale;
    
    // Determine if it's an EV plate (green stripe)
    const isEV = config.sideBandStyle === 'cy'; // using 'cy' for EV styling
    const showFlag = config.showSideBand && config.sideBandStyle !== 'none';
    
    // UK plates use a specific font
    const ukTextStyle: React.CSSProperties = {
      fontFamily: "'UKNumberPlate', 'EuroPlate', sans-serif",
      fontSize: `${fontSize}px`,
      fontWeight: 'normal',
      letterSpacing: `${2 * scale}px`,
      color: config.visuals.fontColor,
      textShadow: 'none',
      lineHeight: 1,
      whiteSpace: 'nowrap',
    };
    
    return (
      <>
        {/* UK Band */}
        {config.showSideBand && (
          <div style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: `${sideBandWidth}px`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2,
          }}>
            <UKBand 
              scale={scale} 
              height="100%" 
              borderRadius={5} 
              showFlag={showFlag}
              isEV={isEV}
              isHovering={isHovering}
              tilt={tilt}
            />
          </div>
        )}
        
        {/* Content area */}
        <div 
          style={{ 
            position: 'absolute',
            left: config.showSideBand ? `${sideBandWidth}px` : 0,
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
            {/* First part (e.g., AB12) */}
            <span style={{ ...ukTextStyle, transform: 'translateZ(15px)', transformStyle: 'preserve-3d' }}>
              {config.letters}
            </span>
            
            {/* Second part (e.g., CDE) */}
            <span style={{ ...ukTextStyle, transform: 'translateZ(15px)', transformStyle: 'preserve-3d' }}>
              {config.numbers}
            </span>
          </div>
        </div>
      </>
    );
  }
  
  renderFormFields(
    config: UKConfig,
    onChange: (config: UKConfig) => void,
    t: Record<string, string>
  ): React.ReactNode {
    return (
      <>
        {/* First Part */}
        <div>
          <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
            {t.letters || 'First Part'}
          </label>
          <input
            type="text"
            value={config.letters}
            onChange={(e) => onChange({ ...config, letters: e.target.value.toUpperCase().slice(0, 4) })}
            className="modern-input"
            maxLength={4}
            placeholder="AB12"
          />
        </div>
        
        {/* Second Part */}
        <div>
          <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
            {t.numbers || 'Second Part'}
          </label>
          <input
            type="text"
            value={config.numbers}
            onChange={(e) => onChange({ ...config, numbers: e.target.value.toUpperCase().slice(0, 3) })}
            className="modern-input"
            maxLength={3}
            placeholder="CDE"
          />
        </div>
        
        {/* Plate Position */}
        <div>
          <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
            {t.platePosition || 'Plate Position'}
          </label>
          <select
            value={config.platePosition}
            onChange={(e) => {
              const pos = e.target.value as 'front' | 'rear';
              onChange({ 
                ...config, 
                platePosition: pos,
                visuals: {
                  ...config.visuals,
                  backgroundColor: pos === 'front' ? '#FFFFFF' : '#FFD700',
                }
              });
            }}
            className="modern-select"
          >
            <option value="front">{t.front || 'Front (White)'}</option>
            <option value="rear">{t.rear || 'Rear (Yellow)'}</option>
          </select>
        </div>
        
        {/* Side Band Options */}
        <div className="flex flex-col gap-3">
          <label className="flex items-center gap-3 text-gray-700 dark:text-gray-300 cursor-pointer group">
            <input
              type="checkbox"
              checked={config.showSideBand}
              onChange={(e) => onChange({ ...config, showSideBand: e.target.checked })}
              className="w-5 h-5 rounded-lg text-purple-600 focus:ring-purple-500 border-gray-300 dark:border-gray-600 transition-all"
            />
            <span className="group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
              {t.showSideBand || 'Show Side Band'}
            </span>
          </label>
        </div>
        
        {/* Side Band Style */}
        {config.showSideBand && (
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
              {t.sideBandStyle || 'Side Band Style'}
            </label>
            <select
              value={config.sideBandStyle}
              onChange={(e) => onChange({ ...config, sideBandStyle: e.target.value as 'gb' | 'union' | 'eng' | 'sco' | 'wal' | 'cy' | 'none' })}
              className="modern-select"
            >
              <option value="gb">GB 🇬🇧</option>
              <option value="union">Union Flag</option>
              <option value="eng">England 🏴󠁧󠁢󠁥󠁮󠁧󠁿</option>
              <option value="sco">Scotland 🏴󠁧󠁢󠁳󠁣󠁴󠁿</option>
              <option value="wal">Wales 🏴󠁧󠁢󠁷󠁬󠁳󠁿</option>
              <option value="cy">Cymru (CY)</option>
              <option value="none">None</option>
            </select>
          </div>
        )}
      </>
    );
  }
  
  serializeConfig(config: UKConfig): URLSearchParams {
    const params = new URLSearchParams();
    params.set('letters', config.letters);
    params.set('numbers', config.numbers);
    params.set('pos', config.platePosition);
    if (!config.showSideBand) params.set('band', '0');
    params.set('style', config.sideBandStyle);
    return params;
  }
  
  parseConfig(params: URLSearchParams): Partial<UKConfig> {
    const pos = params.get('pos') as 'front' | 'rear' | null;
    return {
      letters: params.get('letters') || undefined,
      numbers: params.get('numbers') || undefined,
      platePosition: pos || undefined,
      showSideBand: params.get('band') !== '0',
      sideBandStyle: (params.get('style') as 'gb' | 'union' | 'eng' | 'sco' | 'wal' | 'cy' | 'none') || undefined,
    };
  }
  
  validateConfig(config: UKConfig): string[] {
    const errors: string[] = [];
    if (config.letters.length === 0) errors.push('First part is required');
    if (config.numbers.length === 0) errors.push('Second part is required');
    return errors;
  }
  
  generateFilename(config: UKConfig): string {
    return `${config.letters}${config.numbers}`;
  }
}

// Create and register the strategy
const ukStrategy = new UKStrategy();
registerCountry(ukStrategy);

export default ukStrategy;
