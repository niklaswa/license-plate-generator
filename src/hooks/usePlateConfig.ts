'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { PlateConfig, CountryCode, PlateVisuals, PlateStyle, isGermanyConfig, isAustriaConfig } from '../types';
import { getCountryStrategy, getAllCountryCodes } from '../countries';

/**
 * Hook for managing plate configuration state.
 * Handles:
 * - Initial config from URL hash
 * - Country switching with default configs
 * - URL synchronization
 * - Visual customization
 */
export function usePlateConfig() {
  const [config, setConfigState] = useState<PlateConfig | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  
  // Get current strategy based on config
  const strategy = useMemo(() => {
    if (!config) return null;
    return getCountryStrategy(config.country);
  }, [config?.country]);
  
  // Initialize from URL hash or default
  useEffect(() => {
    if (isInitialized) return;
    
    const initializeConfig = () => {
      const hash = typeof window !== 'undefined' ? window.location.hash.slice(1) : '';
      const params = new URLSearchParams(hash);
      const countryCode = (params.get('country') || 'D') as CountryCode;
      
      const countryStrategy = getCountryStrategy(countryCode);
      if (!countryStrategy) {
        // Fallback to Germany
        const defaultStrategy = getCountryStrategy('D');
        if (defaultStrategy) {
          setConfigState(defaultStrategy.getDefaultConfig());
        }
        setIsInitialized(true);
        return;
      }
      
      // Get default config and merge with URL params
      const defaultConfig = countryStrategy.getDefaultConfig();
      const defaultColors = countryStrategy.getDefaultColors();
      const parsedConfig = countryStrategy.parseConfig(params);
      
      // Parse visual settings from URL
      const visuals: Partial<PlateVisuals> = {};
      if (params.get('fontColor')) visuals.fontColor = params.get('fontColor')!;
      if (params.get('bgColor')) visuals.backgroundColor = params.get('bgColor')!;
      if (params.get('borderColor')) visuals.borderColor = params.get('borderColor')!;
      if (params.get('borderWidth')) visuals.borderWidth = parseInt(params.get('borderWidth')!);
      if (params.get('plateWidth')) visuals.plateWidth = params.get('plateWidth') as 'standard' | 'compact';
      if (params.get('plateStyle')) visuals.plateStyle = params.get('plateStyle') as PlateStyle;
      
      const mergedConfig = {
        ...defaultConfig,
        ...parsedConfig,
        visuals: {
          ...defaultConfig.visuals,
          fontColor: defaultColors.fontColor,
          backgroundColor: defaultColors.backgroundColor,
          ...visuals,
        },
      } as PlateConfig;
      
      setConfigState(mergedConfig);
      setIsInitialized(true);
    };
    
    initializeConfig();
  }, [isInitialized]);
  
  // Update URL hash when config changes
  useEffect(() => {
    if (!config || !strategy || typeof window === 'undefined') return;
    
    const params = strategy.serializeConfig(config);
    params.set('country', config.country);
    
    // Add visual settings
    if (config.visuals.fontColor !== '#000000') params.set('fontColor', config.visuals.fontColor);
    if (config.visuals.backgroundColor !== '#FFFFFF') params.set('bgColor', config.visuals.backgroundColor);
    if (config.visuals.plateWidth !== 'standard') params.set('plateWidth', config.visuals.plateWidth);
    if (config.visuals.plateStyle !== 'normal') params.set('plateStyle', config.visuals.plateStyle);
    
    const newHash = params.toString();
    if (window.location.hash.slice(1) !== newHash) {
      window.history.replaceState(null, '', `#${newHash}`);
    }
  }, [config, strategy]);
  
  // Set config with type safety
  const setConfig = useCallback(<T extends PlateConfig>(newConfig: T | ((prev: T) => T)) => {
    setConfigState((prev) => {
      if (typeof newConfig === 'function') {
        return newConfig(prev as T);
      }
      return newConfig;
    });
  }, []);
  
  // Change country and reset to defaults
  const changeCountry = useCallback((newCountry: CountryCode) => {
    const newStrategy = getCountryStrategy(newCountry);
    if (newStrategy) {
      const defaultConfig = newStrategy.getDefaultConfig();
      const colors = newStrategy.getDefaultColors();
      setConfigState({
        ...defaultConfig,
        visuals: {
          ...defaultConfig.visuals,
          fontColor: colors.fontColor,
          backgroundColor: colors.backgroundColor,
        },
      });
    }
  }, []);
  
  // Update visual settings
  const updateVisuals = useCallback((updates: Partial<PlateVisuals>) => {
    setConfigState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        visuals: {
          ...prev.visuals,
          ...updates,
        },
      };
    });
  }, []);
  
  // Get available countries
  const availableCountries = useMemo(() => {
    return getAllCountryCodes().map((code) => {
      const s = getCountryStrategy(code);
      return {
        code,
        flag: s?.flag || '🏳️',
        name: code,
      };
    });
  }, []);
  
  return {
    config,
    setConfig,
    strategy,
    changeCountry,
    updateVisuals,
    availableCountries,
    isInitialized,
  };
}

export default usePlateConfig;
