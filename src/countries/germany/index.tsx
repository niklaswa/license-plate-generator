'use client';

import React from 'react';
import { BaseCountryStrategy, PlateRenderOptions } from '../base';
import { GermanyConfig, GermanState, GERMAN_STATE_NAMES, createDefaultVisuals } from '../../types';
import { registerCountry } from '../registry';
import EUBand from '../../components/bands/EUBand';
import StatePlakette from '../../components/plaketten/StatePlakette';
import HUPlakette from '../../components/plaketten/HUPlakette';
import BundeswehrPlakette from '../../components/plaketten/BundeswehrPlakette';

const CURRENT_YEAR = new Date().getFullYear();

/**
 * Germany plate strategy.
 * Handles:
 * - Standard plates (City-AB-1234)
 * - Military plates (Y-123456)
 * - Seasonal plates
 * - Electric (E) and Historic (H) suffixes
 * - State plakette and HU plakette
 */
export class GermanyStrategy extends BaseCountryStrategy<GermanyConfig> {
  readonly code = 'D' as const;
  readonly flag = '🇩🇪';
  readonly hasEUBand = true;
  readonly hasRightBand = false;
  
  getDefaultConfig(): GermanyConfig {
    return {
      country: 'D',
      visuals: createDefaultVisuals(),
      cityCode: 'M',
      letters: 'AB',
      numbers: '1234',
      suffix: '',
      state: 'BY',
      city: 'München',
      showStatePlakette: true,
      showHUPlakette: true,
      huYear: CURRENT_YEAR + 2,
      huMonth: 7,
      seasonalPlate: null,
    };
  }
  
  getDefaultColors() {
    return { fontColor: '#000000', backgroundColor: '#FFFFFF' };
  }
  
  /**
   * Check if this is a military plate (Y prefix)
   */
  isMilitaryPlate(config: GermanyConfig): boolean {
    return config.cityCode === 'Y';
  }
  
  /**
   * Check if this is a diplomatic plate (numeric city code)
   */
  isDiplomaticPlate(config: GermanyConfig): boolean {
    return /^\d+$/.test(config.cityCode);
  }
  
  renderPlateContent(
    config: GermanyConfig,
    scale: number,
    options: PlateRenderOptions
  ): React.ReactNode {
    const { textStyle, tilt, isHovering, compressionRatio, contentRef } = options;
    const euBandWidth = 45 * scale;
    const contentPadding = 6 * scale;
    const seasonalPlateWidth = config.seasonalPlate ? 37 * scale : 0;
    const isMilitary = this.isMilitaryPlate(config);
    const isDiplomatic = this.isDiplomaticPlate(config);
    
    return (
      <>
        {/* EU Band or German Flag for military */}
        {isMilitary ? (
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
            <div style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              borderRadius: `${2 * scale}px`,
              overflow: 'hidden',
              position: 'relative',
            }}>
              <div style={{ flex: 1, backgroundColor: '#000000' }} />
              <div style={{ flex: 1, backgroundColor: '#DD0000' }} />
              <div style={{ flex: 1, backgroundColor: '#FFCE00' }} />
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
                  }}
                />
              )}
            </div>
          </div>
        ) : (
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
            <EUBand scale={config.seasonalPlate ? scale * 0.9 : scale} countryCode="D" height="100%" showDinGepruft borderRadius={5} />
          </div>
        )}
        
        {/* Content area */}
        <div 
          style={{ 
            position: 'absolute',
            left: `${euBandWidth}px`,
            right: seasonalPlateWidth > 0 ? `${seasonalPlateWidth + contentPadding}px` : 0,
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
            {isMilitary ? (
              // Military format: Y-123456 with Bundeswehr plakette
              <>
                <span style={{ ...textStyle, transform: 'translateZ(15px)', transformStyle: 'preserve-3d' }}>
                  {config.cityCode}
                </span>
                <div style={{ transformStyle: 'preserve-3d' }}>
                  <BundeswehrPlakette scale={scale * 0.95} isHovering={isHovering} tilt={tilt} />
                </div>
                <span style={{ ...textStyle, transform: 'translateZ(15px)', transformStyle: 'preserve-3d' }}>
                  {config.numbers}{config.suffix}
                </span>
              </>
            ) : (
              // Standard format
              <>
                {/* City code */}
                <span style={{ ...textStyle, transform: 'translateZ(15px)', transformStyle: 'preserve-3d' }}>
                  {config.cityCode}{isDiplomatic ? '\u200A' : ''}
                </span>
                
                {/* Plaketten */}
                {(config.showStatePlakette || config.showHUPlakette) && (
                  <div
                    style={{
                      position: 'relative',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: isDiplomatic ? `${14 * scale}px` : `${4 * scale}px`,
                      flexShrink: 0,
                      transform: compressionRatio < 1 ? `scaleX(${1 / compressionRatio})` : undefined,
                      transformStyle: 'preserve-3d',
                    }}
                  >
                    {/* HU Plakette (top) */}
                    <div style={{ visibility: config.showHUPlakette ? 'visible' : 'hidden' }}>
                      <HUPlakette year={config.huYear} month={config.huMonth} scale={scale * 0.8} />
                    </div>
                    {/* Horizontal line for diplomatic plates */}
                    {isDiplomatic && config.showStatePlakette && (
                      <span style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%) translateZ(15px)',
                        ...textStyle,
                        lineHeight: 1,
                        transformStyle: 'preserve-3d',
                      }}>-</span>
                    )}
                    {/* State Plakette (bottom) */}
                    {config.showStatePlakette && (
                      <StatePlakette 
                        state={config.state} 
                        city={config.city} 
                        scale={scale * 0.95} 
                        isHovering={isHovering} 
                        tilt={tilt} 
                      />
                    )}
                  </div>
                )}
                
                {/* Letters and numbers */}
                <span style={{ ...textStyle, transform: 'translateZ(15px)', transformStyle: 'preserve-3d' }}>
                  {config.letters}{'\u200A'}{config.numbers}{config.suffix}
                </span>
              </>
            )}
          </div>
        </div>
        
        {/* Seasonal plate indicators */}
        {config.seasonalPlate && (
          <div style={{
            position: 'absolute',
            right: `${contentPadding}px`,
            top: '50%',
            transform: 'translateY(-50%) translateZ(15px)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            fontSize: `${28 * scale}px`,
            fontFamily: 'EuroPlate, sans-serif',
            fontWeight: 'normal',
            color: config.visuals.fontColor,
            lineHeight: 1,
            transformStyle: 'preserve-3d',
          }}>
            <span style={{ letterSpacing: `${1 * scale}px` }}>
              {String(config.seasonalPlate.startMonth).padStart(2, '0')}
            </span>
            <div style={{
              width: `${20 * scale}px`,
              height: `${2 * scale}px`,
              backgroundColor: config.visuals.fontColor,
              margin: `${2 * scale}px 0`,
            }} />
            <span style={{ letterSpacing: `${1 * scale}px` }}>
              {String(config.seasonalPlate.endMonth).padStart(2, '0')}
            </span>
          </div>
        )}
      </>
    );
  }
  
  renderFormFields(
    config: GermanyConfig,
    onChange: (config: GermanyConfig) => void,
    t: Record<string, string>
  ): React.ReactNode {
    const isMilitary = this.isMilitaryPlate(config);
    const months = (t as { months?: string[] }).months || ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    return (
      <>
        {/* City Code */}
        <div>
          <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
            {isMilitary ? '🪖 Kennbuchstabe' : (t.cityCode || 'City Code')}
          </label>
          <input
            type="text"
            value={config.cityCode}
            onChange={(e) => onChange({ ...config, cityCode: e.target.value.toUpperCase().slice(0, 3) })}
            className="modern-input"
            maxLength={3}
            placeholder={isMilitary ? "Y" : "M, B, HH..."}
          />
        </div>
        
        {/* Letters (not for military) */}
        {!isMilitary && (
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
        )}
        
        {/* Numbers */}
        <div>
          <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
            {isMilitary ? 'Ziffernfolge' : (t.numbers || 'Numbers')}
          </label>
          <input
            type="text"
            value={config.numbers}
            onChange={(e) => onChange({ 
              ...config, 
              numbers: isMilitary 
                ? e.target.value.toUpperCase().slice(0, 6)
                : e.target.value.replace(/\D/g, '').slice(0, 4)
            })}
            className="modern-input"
            maxLength={isMilitary ? 6 : 4}
            placeholder={isMilitary ? "12-AB4" : "1234"}
          />
        </div>
        
        {/* Suffix */}
        <div>
          <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
            {t.suffix || 'Suffix'}
          </label>
          <select
            value={config.suffix}
            onChange={(e) => onChange({ ...config, suffix: e.target.value as '' | 'E' | 'H' })}
            className="modern-select"
          >
            <option value="">Normal</option>
            <option value="E">E (Elektro)</option>
            <option value="H">H (Oldtimer)</option>
          </select>
        </div>
        
        {/* German-specific options (not for military) */}
        {!isMilitary && (
          <div className="md:col-span-2 lg:col-span-3">
            <GermanyAdvancedOptions config={config} onChange={onChange} t={t} months={months} />
          </div>
        )}
      </>
    );
  }
  
  serializeConfig(config: GermanyConfig): URLSearchParams {
    const params = new URLSearchParams();
    params.set('code', config.cityCode);
    params.set('letters', config.letters);
    params.set('numbers', config.numbers);
    if (config.suffix) params.set('suffix', config.suffix);
    if (!config.showStatePlakette) params.set('wappen', '0');
    if (!config.showHUPlakette) params.set('hu', '0');
    params.set('state', config.state);
    params.set('city', config.city);
    params.set('huYear', String(config.huYear));
    params.set('huMonth', String(config.huMonth));
    if (config.seasonalPlate) {
      params.set('seasonStart', String(config.seasonalPlate.startMonth));
      params.set('seasonEnd', String(config.seasonalPlate.endMonth));
    }
    return params;
  }
  
  parseConfig(params: URLSearchParams): Partial<GermanyConfig> {
    const seasonalStart = params.get('seasonStart');
    const seasonalEnd = params.get('seasonEnd');
    const seasonalPlate = seasonalStart && seasonalEnd 
      ? { startMonth: parseInt(seasonalStart), endMonth: parseInt(seasonalEnd) }
      : null;
    
    return {
      cityCode: params.get('code') || undefined,
      letters: params.get('letters') || undefined,
      numbers: params.get('numbers') || undefined,
      suffix: (params.get('suffix') as '' | 'E' | 'H') || undefined,
      showStatePlakette: params.get('wappen') !== '0',
      showHUPlakette: params.get('hu') !== '0',
      state: (params.get('state') as GermanState) || undefined,
      city: params.get('city') || undefined,
      huYear: params.get('huYear') ? parseInt(params.get('huYear')!) : undefined,
      huMonth: params.get('huMonth') ? parseInt(params.get('huMonth')!) : undefined,
      seasonalPlate,
    };
  }
  
  validateConfig(config: GermanyConfig): string[] {
    const errors: string[] = [];
    if (config.cityCode.length === 0) errors.push('City code is required');
    if (config.cityCode.length > 3) errors.push('City code max 3 characters');
    if (!this.isMilitaryPlate(config)) {
      if (config.letters.length > 2) errors.push('Letters max 2 characters');
      if (config.numbers.length > 4) errors.push('Numbers max 4 digits');
    }
    return errors;
  }
  
  generateFilename(config: GermanyConfig): string {
    return `${config.cityCode}${config.letters}${config.numbers}${config.suffix}`;
  }
}

/**
 * Advanced options component for German plates
 */
function GermanyAdvancedOptions({
  config,
  onChange,
  t,
  months,
}: {
  config: GermanyConfig;
  onChange: (config: GermanyConfig) => void;
  t: Record<string, string>;
  months: string[];
}) {
  const [isExpanded, setIsExpanded] = React.useState(true);
  
  return (
    <div className="mt-6 border-t border-gray-200/50 dark:border-gray-700/50 pt-6">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-3 text-lg font-medium text-gray-800 dark:text-white mb-4 hover:text-purple-600 dark:hover:text-purple-400 transition-all duration-300 group"
      >
        <span className={`transform transition-transform duration-300 ${isExpanded ? 'rotate-90' : ''} group-hover:text-purple-500`}>▶</span>
        <span className="flex items-center gap-2">
          <span className="text-2xl">🇩🇪</span>
          {t.state || 'State'} / {t.city || 'City'} / Saisonkennzeichen
        </span>
      </button>
      
      {isExpanded && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-in slide-in-from-top-2 duration-300">
          {/* State Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
              {t.state || 'State'}
            </label>
            <select
              value={config.state}
              onChange={(e) => onChange({ ...config, state: e.target.value as GermanState })}
              className="modern-select"
            >
              {Object.entries(GERMAN_STATE_NAMES).map(([code, name]) => (
                <option key={code} value={code}>{name}</option>
              ))}
            </select>
          </div>
          
          {/* City Name */}
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
              {t.city || 'City'}
            </label>
            <input
              type="text"
              value={config.city}
              onChange={(e) => onChange({ ...config, city: e.target.value.slice(0, 35) })}
              className="modern-input"
              maxLength={35}
              placeholder="München, Düsseldorf..."
            />
          </div>
          
          {/* HU Year */}
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
              {t.huYear || 'Inspection Year'}
            </label>
            <select
              value={config.huYear}
              onChange={(e) => onChange({ ...config, huYear: parseInt(e.target.value) })}
              className="modern-select"
            >
              {Array.from({ length: 21 }, (_, i) => CURRENT_YEAR - 10 + i).map((year) => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
          
          {/* HU Month */}
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
              {t.huMonth || 'Inspection Month'}
            </label>
            <select
              value={config.huMonth}
              onChange={(e) => onChange({ ...config, huMonth: parseInt(e.target.value) })}
              className="modern-select"
            >
              {months.map((monthName: string, index: number) => (
                <option key={index + 1} value={index + 1}>{monthName}</option>
              ))}
            </select>
          </div>
          
          {/* Checkboxes */}
          <div className="flex flex-col gap-3">
            <label className="flex items-center gap-3 text-gray-700 dark:text-gray-300 cursor-pointer group">
              <input
                type="checkbox"
                checked={config.showStatePlakette}
                onChange={(e) => onChange({ ...config, showStatePlakette: e.target.checked })}
                className="w-5 h-5 rounded-lg text-purple-600 focus:ring-purple-500 border-gray-300 dark:border-gray-600 transition-all"
              />
              <span className="group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                {t.showStatePlakette || 'Show State Emblem'}
              </span>
            </label>
            <label className="flex items-center gap-3 text-gray-700 dark:text-gray-300 cursor-pointer group">
              <input
                type="checkbox"
                checked={config.showHUPlakette}
                onChange={(e) => onChange({ ...config, showHUPlakette: e.target.checked })}
                className="w-5 h-5 rounded-lg text-purple-600 focus:ring-purple-500 border-gray-300 dark:border-gray-600 transition-all"
              />
              <span className="group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                {t.showHUPlakette || 'Show Inspection Sticker'}
              </span>
            </label>
            <label className="flex items-center gap-3 text-gray-700 dark:text-gray-300 cursor-pointer group">
              <input
                type="checkbox"
                checked={config.seasonalPlate !== null}
                onChange={(e) => {
                  if (e.target.checked) {
                    onChange({ ...config, seasonalPlate: { startMonth: 3, endMonth: 10 } });
                  } else {
                    onChange({ ...config, seasonalPlate: null });
                  }
                }}
                className="w-5 h-5 rounded-lg text-purple-600 focus:ring-purple-500 border-gray-300 dark:border-gray-600 transition-all"
              />
              <span className="group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                Saisonkennzeichen
              </span>
            </label>
          </div>
          
          {/* Seasonal Plate Month Selection */}
          {config.seasonalPlate && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
                  Saison Start
                </label>
                <select
                  value={config.seasonalPlate.startMonth}
                  onChange={(e) => onChange({
                    ...config,
                    seasonalPlate: config.seasonalPlate 
                      ? { ...config.seasonalPlate, startMonth: parseInt(e.target.value) }
                      : null
                  })}
                  className="modern-select"
                >
                  {months.map((monthName: string, index: number) => (
                    <option key={index + 1} value={index + 1}>{monthName}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
                  Saison Ende
                </label>
                <select
                  value={config.seasonalPlate.endMonth}
                  onChange={(e) => onChange({
                    ...config,
                    seasonalPlate: config.seasonalPlate 
                      ? { ...config.seasonalPlate, endMonth: parseInt(e.target.value) }
                      : null
                  })}
                  className="modern-select"
                >
                  {months.map((monthName: string, index: number) => (
                    <option key={index + 1} value={index + 1}>{monthName}</option>
                  ))}
                </select>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

// Create and register the strategy
const germanyStrategy = new GermanyStrategy();
registerCountry(germanyStrategy);

export default germanyStrategy;
