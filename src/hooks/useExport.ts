'use client';

import { useCallback, useRef } from 'react';
import { domToPng } from 'modern-screenshot';
import { PlateConfig } from '../types';
import { getCountryStrategy } from '../countries';

export interface ExportOptions {
  scale?: number;
  format?: 'png' | 'jpeg';
  quality?: number;
}

/**
 * Hook for exporting plates as images.
 * Handles high-resolution export with proper scaling.
 */
export function useExport() {
  const exportRef = useRef<HTMLDivElement>(null);
  
  const exportPlate = useCallback(async (
    config: PlateConfig,
    element: HTMLElement | null,
    options: ExportOptions = {}
  ) => {
    if (!element) {
      console.error('No element to export');
      return;
    }
    
    const { scale = 4, format = 'png' } = options;
    
    try {
      // Generate filename from strategy
      const strategy = getCountryStrategy(config.country);
      const filename = strategy?.generateFilename(config) || 'plate';
      
      // Capture as high-res image
      const dataUrl = await domToPng(element, {
        scale,
        style: {
          transform: 'none',
          transformStyle: 'flat',
        },
      });
      
      // Create download link
      const link = document.createElement('a');
      link.download = `${filename}.${format}`;
      link.href = dataUrl;
      link.click();
      
      return dataUrl;
    } catch (error) {
      console.error('Export failed:', error);
      throw error;
    }
  }, []);
  
  const copyToClipboard = useCallback(async (
    element: HTMLElement | null,
    options: ExportOptions = {}
  ) => {
    if (!element) {
      console.error('No element to copy');
      return false;
    }
    
    const { scale = 4 } = options;
    
    try {
      const dataUrl = await domToPng(element, {
        scale,
        style: {
          transform: 'none',
          transformStyle: 'flat',
        },
      });
      
      // Convert to blob
      const response = await fetch(dataUrl);
      const blob = await response.blob();
      
      // Copy to clipboard
      await navigator.clipboard.write([
        new ClipboardItem({
          [blob.type]: blob,
        }),
      ]);
      
      return true;
    } catch (error) {
      console.error('Copy failed:', error);
      return false;
    }
  }, []);
  
  return {
    exportRef,
    exportPlate,
    copyToClipboard,
  };
}

export default useExport;
