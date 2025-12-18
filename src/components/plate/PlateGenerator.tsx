'use client';

import React, { useRef, useState, useCallback } from 'react';
import { domToPng } from 'modern-screenshot';
import { PlateConfig, CountryCode, COUNTRY_FLAGS, PlateStyle } from '../../types';
import { getCountryStrategy, getAllCountryCodes } from '../../countries';
import { usePlateConfig, useExport } from '../../hooks';
import { useTranslation } from '../../i18n/useTranslation';
import { SUPPORTED_LANGUAGES, LANGUAGE_NAMES, Language } from '../../i18n/translations';
import LicensePlate from './LicensePlate';

/**
 * Refactored PlateGenerator component.
 * Uses hooks for state management and strategy pattern for country-specific forms.
 */
export default function PlateGenerator() {
  const { t, language, changeLanguage } = useTranslation();
  const { config, setConfig, strategy, changeCountry, updateVisuals, availableCountries, isInitialized } = usePlateConfig();
  const plateRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [showCopiedMessage, setShowCopiedMessage] = useState(false);
  const [scale, setScale] = useState(1);
  
  // Export handler
  const handleExport = useCallback(async () => {
    if (!plateRef.current || !config) return;
    
    setIsExporting(true);
    try {
      const filename = strategy?.generateFilename(config) || 'plate';
      
      // Get actual DOM dimensions
      const domWidth = plateRef.current.offsetWidth;
      const domHeight = plateRef.current.offsetHeight;
      
      // Calculate export dimensions (420px width, maintaining aspect ratio)
      const aspectRatio = domWidth / domHeight;
      const exportWidth = 420;
      const exportHeight = Math.round(exportWidth / aspectRatio);
      
      // Capture at high resolution
      const fullDataUrl = await domToPng(plateRef.current, {
        scale: 3,
      });
      
      // Resize to target dimensions
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = reject;
        img.src = fullDataUrl;
      });
      
      const canvas = document.createElement('canvas');
      canvas.width = exportWidth;
      canvas.height = exportHeight;
      const ctx = canvas.getContext('2d')!;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, exportWidth, exportHeight);
      
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `${filename}.png`;
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  }, [config, strategy]);
  
  // Copy to clipboard handler
  const handleCopy = useCallback(async () => {
    if (!plateRef.current) return;
    
    try {
      // Get actual DOM dimensions
      const domWidth = plateRef.current.offsetWidth;
      const domHeight = plateRef.current.offsetHeight;
      
      // Calculate export dimensions (420px width, maintaining aspect ratio)
      const aspectRatio = domWidth / domHeight;
      const exportWidth = 420;
      const exportHeight = Math.round(exportWidth / aspectRatio);
      
      // Capture at high resolution
      const fullDataUrl = await domToPng(plateRef.current, {
        scale: 3,
      });
      
      // Resize to target dimensions
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = reject;
        img.src = fullDataUrl;
      });
      
      const canvas = document.createElement('canvas');
      canvas.width = exportWidth;
      canvas.height = exportHeight;
      const ctx = canvas.getContext('2d')!;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, exportWidth, exportHeight);
      
      const blob = await new Promise<Blob>((resolve) => {
        canvas.toBlob((b) => resolve(b!), 'image/png');
      });
      
      await navigator.clipboard.write([
        new ClipboardItem({
          [blob.type]: blob,
        }),
      ]);
      
      setShowCopiedMessage(true);
      setTimeout(() => setShowCopiedMessage(false), 2000);
    } catch (error) {
      console.error('Copy failed:', error);
    }
  }, []);
  
  // Loading state
  if (!isInitialized || !config || !strategy) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-blue-50 dark:from-gray-900 dark:via-purple-900/20 dark:to-gray-900 flex items-center justify-center">
        <div className="animate-pulse text-gray-500 dark:text-gray-400">
          Loading...
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-blue-50 dark:from-gray-900 dark:via-purple-900/20 dark:to-gray-900 py-6 px-4 md:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <header className="text-center space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-purple-600 bg-clip-text text-transparent animate-gradient-x">
            {t.pageTitle}
          </h1>
        </header>
        
        {/* Language selector */}
        <div className="flex justify-end">
          <select
            value={language}
            onChange={(e) => changeLanguage(e.target.value as Language)}
            className="modern-select w-auto"
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>{LANGUAGE_NAMES[lang]}</option>
            ))}
          </select>
        </div>
        
        {/* Plate Preview */}
        <div className="flex flex-col items-center gap-6">
          <div className="relative">
            <LicensePlate
              ref={plateRef}
              config={config}
              scale={scale}
            />
          </div>
          
          {/* Scale slider */}
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Scale:
            </span>
            <input
              type="range"
              min="0.5"
              max="2"
              step="0.1"
              value={scale}
              onChange={(e) => setScale(parseFloat(e.target.value))}
              className="w-32"
            />
            <span className="text-sm font-mono text-gray-600 dark:text-gray-400">
              {scale.toFixed(1)}x
            </span>
          </div>
          
          {/* Export buttons */}
          <div className="flex gap-4">
            <button
              onClick={handleExport}
              disabled={isExporting}
              className="modern-button bg-gradient-to-r from-purple-500 to-blue-500 text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg transition-all disabled:opacity-50"
            >
              {isExporting ? 'Exporting...' : t.exportPNG}
            </button>
            <button
              onClick={handleCopy}
              className="modern-button bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 px-6 py-3 rounded-xl font-medium hover:shadow-lg transition-all relative"
            >
              {showCopiedMessage ? '✓ Copied!' : '📋 Copy'}
            </button>
          </div>
        </div>
        
        {/* Configuration Panel */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl shadow-xl p-6 md:p-8 border border-white/20 dark:border-gray-700/50">
          {/* Country Selection */}
          <div className="mb-6">
            <label className="block text-lg font-semibold text-gray-800 dark:text-white mb-4">
              {t.country || 'Country'}
            </label>
            <div className="flex flex-wrap gap-2">
              {availableCountries.map(({ code, flag }) => (
                <button
                  key={code}
                  onClick={() => changeCountry(code as CountryCode)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    config.country === code
                      ? 'bg-purple-500 text-white shadow-lg scale-105'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  {flag} {code}
                </button>
              ))}
            </div>
          </div>
          
          {/* Country-specific form fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-6">
            {strategy.renderFormFields(config, setConfig as any, t as unknown as Record<string, string>)}
          </div>
          
          {/* Visual Settings */}
          <div className="border-t border-gray-200/50 dark:border-gray-700/50 pt-6 mt-6">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
              {t.plateStyle}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {/* Font Color */}
              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
                  {t.fontColor}
                </label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={config.visuals.fontColor}
                    onChange={(e) => updateVisuals({ fontColor: e.target.value })}
                    className="w-12 h-10 rounded-lg cursor-pointer border-2 border-gray-300 dark:border-gray-600"
                  />
                  <input
                    type="text"
                    value={config.visuals.fontColor}
                    onChange={(e) => updateVisuals({ fontColor: e.target.value })}
                    className="modern-input flex-1"
                    placeholder="#000000"
                  />
                </div>
              </div>
              
              {/* Background Color */}
              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
                  {t.backgroundColor}
                </label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={config.visuals.backgroundColor}
                    onChange={(e) => updateVisuals({ backgroundColor: e.target.value })}
                    className="w-12 h-10 rounded-lg cursor-pointer border-2 border-gray-300 dark:border-gray-600"
                  />
                  <input
                    type="text"
                    value={config.visuals.backgroundColor}
                    onChange={(e) => updateVisuals({ backgroundColor: e.target.value })}
                    className="modern-input flex-1"
                    placeholder="#FFFFFF"
                  />
                </div>
              </div>
              
              {/* Plate Width */}
              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
                  {t.plateWidth}
                </label>
                <select
                  value={config.visuals.plateWidth}
                  onChange={(e) => updateVisuals({ plateWidth: e.target.value as 'standard' | 'compact' })}
                  className="modern-select"
                >
                  <option value="standard">{t.widthStandard}</option>
                  <option value="compact">{t.widthCompact}</option>
                </select>
              </div>
              
              {/* Plate Style */}
              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
                  {t.plateStyle}
                </label>
                <select
                  value={config.visuals.plateStyle}
                  onChange={(e) => updateVisuals({ plateStyle: e.target.value as PlateStyle })}
                  className="modern-select"
                >
                  <option value="normal">{t.styleNormal}</option>
                  <option value="3d-black-glossy">{t.style3DBlack}</option>
                  <option value="3d-black-matte">{t.style3DBlackMatte}</option>
                  <option value="3d-carbon-glossy">{t.style3DCarbon}</option>
                  <option value="3d-carbon-matte">{t.style3DCarbonMatte}</option>
                </select>
              </div>
            </div>
          </div>
        </div>
        
        {/* Footer */}
        <footer className="text-center text-sm text-gray-500 dark:text-gray-400">
          <p>{t.wappenAttribution}</p>
        </footer>
      </div>
    </div>
  );
}
