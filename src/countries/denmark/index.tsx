'use client';

import React from 'react';
import { BaseCountryStrategy, PlateRenderOptions } from '../base';
import { DenmarkConfig, createDefaultVisuals } from '../../types';
import { registerCountry } from '../registry';
import EUBand from '../../components/bands/EUBand';

/**
 * Denmark plate strategy.
 * Handles:
 * - Standard plates (AB 12 345)
 * - White plate with red border
 * - Classic (without EU band) and Euro (with EU band) variants
 */
export class DenmarkStrategy extends BaseCountryStrategy<DenmarkConfig> {
  readonly code = 'DK' as const;
  readonly flag = '🇩🇰';
  readonly hasEUBand = true;
  readonly hasRightBand = false;
  
  getDefaultConfig(): DenmarkConfig {
    return {
      country: 'DK',
      visuals: {
        ...createDefaultVisuals(),
        fontColor: '#000000',
        backgroundColor: '#FFFFFF',
        borderColor: '#C8102E',
        borderWidth: 4,
      },
      letters: 'AB',
      numbers1: '12',
      numbers2: '345',
      showCoatOfArms: false,
    };
  }
  
  getDefaultColors() {
    return { fontColor: '#000000', backgroundColor: '#FFFFFF' };
  }
  
  /**
   * Format Danish plate text with proper spacing.
   * Format: AB 12 345 (letters, thin space, numbers1, thin space, numbers2)
   */
  formatPlateText(text: string): string {
    // Parse text into parts - this is for the optional interface method
    const letters = text.slice(0, 2);
    const numbers = text.slice(2);
    if (!numbers) return letters;
    const firstPair = numbers.slice(0, 2);
    const rest = numbers.slice(2);
    return `${letters}\u2009${firstPair}${rest ? `\u2009${rest}` : ''}`;
  }
  
  /**
   * Format Danish plate from individual parts.
   */
  private formatPlateParts(letters: string, numbers1: string, numbers2: string): string {
    // Use thin space (U+2009) between groups
    let text = letters;
    if (numbers1) {
      text += '\u2009' + numbers1;
    }
    if (numbers2) {
      text += '\u2009' + numbers2;
    }
    return text;
  }
  
  renderPlateContent(
    config: DenmarkConfig,
    scale: number,
    options: PlateRenderOptions
  ): React.ReactNode {
    const { textStyle, compressionRatio, contentRef, isHovering, tilt } = options;
    const euBandWidth = 45 * scale;
    const contentPadding = 6 * scale;
    const framePadding = 1.5 * scale;
    
    const formattedText = this.formatPlateParts(config.letters, config.numbers1, config.numbers2);
    
    return (
      <>
        {/* Reflective overlay */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(120deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.06) 38%, rgba(255,255,255,0.14) 60%, rgba(255,255,255,0.05) 100%)',
            pointerEvents: 'none',
          }}
        />
        
        {/* EU Band */}
        <div style={{
          position: 'absolute',
          left: `${framePadding}px`,
          top: `${framePadding}px`,
          bottom: `${framePadding}px`,
          width: `${euBandWidth}px`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 2,
        }}>
          <EUBand scale={scale} countryCode="DK" height="100%" borderRadius={5} />
        </div>
        
        {/* Content area */}
        <div 
          style={{ 
            position: 'absolute',
            left: `${euBandWidth + framePadding}px`,
            right: `${framePadding}px`,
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
              transform: compressionRatio < 1 ? `scaleX(${compressionRatio})` : undefined,
              transformOrigin: 'center',
              transformStyle: 'preserve-3d',
            }}
          >
            <span style={{ 
              ...textStyle, 
              letterSpacing: `${1.2 * scale}px`,
              transform: 'translateZ(15px)', 
              transformStyle: 'preserve-3d' 
            }}>
              {formattedText}
            </span>
          </div>
        </div>
      </>
    );
  }
  
  renderFormFields(
    config: DenmarkConfig,
    onChange: (config: DenmarkConfig) => void,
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
            onChange={(e) => onChange({ 
              ...config, 
              letters: e.target.value.toUpperCase().replace(/Q/g, '').replace(/[^A-Z]/g, '').slice(0, 2) 
            })}
            className="modern-input"
            maxLength={2}
            placeholder="AB"
          />
        </div>
        
        {/* Numbers 1 */}
        <div>
          <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
            {t.numbers || 'Numbers'} 1
          </label>
          <input
            type="text"
            value={config.numbers1}
            onChange={(e) => onChange({ ...config, numbers1: e.target.value.replace(/\D/g, '').slice(0, 2) })}
            className="modern-input"
            maxLength={2}
            placeholder="12"
          />
        </div>
        
        {/* Numbers 2 */}
        <div>
          <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
            {t.numbers || 'Numbers'} 2
          </label>
          <input
            type="text"
            value={config.numbers2}
            onChange={(e) => onChange({ ...config, numbers2: e.target.value.replace(/\D/g, '').slice(0, 3) })}
            className="modern-input"
            maxLength={3}
            placeholder="345"
          />
        </div>
      </>
    );
  }
  
  serializeConfig(config: DenmarkConfig): URLSearchParams {
    const params = new URLSearchParams();
    params.set('letters', config.letters);
    params.set('num1', config.numbers1);
    params.set('num2', config.numbers2);
    return params;
  }
  
  parseConfig(params: URLSearchParams): Partial<DenmarkConfig> {
    return {
      letters: params.get('letters') || undefined,
      numbers1: params.get('num1') || undefined,
      numbers2: params.get('num2') || undefined,
    };
  }
  
  validateConfig(config: DenmarkConfig): string[] {
    const errors: string[] = [];
    if (config.letters.length === 0) errors.push('Letters are required');
    if (config.letters.length > 2) errors.push('Letters max 2 characters');
    return errors;
  }
  
  generateFilename(config: DenmarkConfig): string {
    return `${config.letters}${config.numbers1}${config.numbers2}`;
  }
}

// Create and register the strategy
const denmarkStrategy = new DenmarkStrategy();
registerCountry(denmarkStrategy);

export default denmarkStrategy;
