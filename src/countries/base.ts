// ========== Country Strategy Base Interface ==========
// Defines the contract that all country implementations must follow

import React from 'react';
import { PlateConfig, PlateVisuals, PlateDimensions, CountryCode } from '../types';

/**
 * Strategy interface for country-specific plate behavior.
 * Each country implements this interface to define its own:
 * - Default configuration
 * - Rendering logic
 * - Form fields
 * - Serialization
 * - Validation
 */
export interface CountryStrategy<T extends PlateConfig = PlateConfig> {
  // ========== Metadata ==========
  /** Country code (e.g., 'D' for Germany) */
  readonly code: CountryCode;
  
  /** Flag emoji for the country */
  readonly flag: string;
  
  /** Whether this country has an EU band on the left */
  readonly hasEUBand: boolean;
  
  /** Whether this country has a right band (France, Italy) */
  readonly hasRightBand: boolean;

  // ========== Configuration ==========
  /**
   * Returns the default configuration for this country.
   * Called when switching to this country.
   */
  getDefaultConfig(): T;
  
  /**
   * Returns the default colors for this country's plates.
   * E.g., Netherlands has yellow background.
   */
  getDefaultColors(): { fontColor: string; backgroundColor: string };
  
  /**
   * Returns the plate dimensions for the given config.
   * Some countries have different sizes (e.g., Danish type 1 vs type 3).
   */
  getDimensions(config: T): PlateDimensions;

  // ========== Rendering ==========
  /**
   * Renders the plate content (everything inside the plate frame).
   * Does NOT include the frame/border - that's handled by PlateFrame.
   */
  renderPlateContent(
    config: T,
    scale: number,
    options: PlateRenderOptions
  ): React.ReactNode;
  
  /**
   * Renders the form fields specific to this country.
   * Common fields (width, style, colors) are handled by the parent form.
   */
  renderFormFields(
    config: T,
    onChange: (config: T) => void,
    translations: Record<string, string>
  ): React.ReactNode;

  // ========== Serialization ==========
  /**
   * Serializes the country-specific config to URL search params.
   * Common params (country, colors, width, style) are handled separately.
   */
  serializeConfig(config: T): URLSearchParams;
  
  /**
   * Parses URL search params into a partial config.
   * Returns only the country-specific fields.
   */
  parseConfig(params: URLSearchParams): Partial<T>;

  // ========== Validation ==========
  /**
   * Validates the configuration.
   * Returns an array of error messages, empty if valid.
   */
  validateConfig(config: T): string[];

  // ========== Export ==========
  /**
   * Generates a filename for PNG export (without extension).
   * E.g., "MAB1234E" for a German plate.
   */
  generateFilename(config: T): string;

  // ========== Optional Methods ==========
  /**
   * Formats text input for the plate (optional).
   * E.g., Danish plates format as "AB 12 345".
   */
  formatPlateText?(text: string): string;
  
  /**
   * Returns the font family for this country's plates (optional).
   * Defaults to 'EuroPlate' if not provided.
   */
  getFontFamily?(): string;
  
  /**
   * Returns country-specific visual features (optional).
   */
  getVisualFeatures?(): CountryVisualFeatures;
}

/**
 * Options passed to renderPlateContent
 */
export interface PlateRenderOptions {
  /** Current tilt for 3D effect */
  tilt: { rotateX: number; rotateY: number };
  /** Whether the plate is being hovered */
  isHovering: boolean;
  /** Computed text styles based on plate style */
  textStyle: React.CSSProperties;
  /** Compression ratio for fitting text */
  compressionRatio: number;
  /** Ref to content element for width measurement */
  contentRef: React.RefObject<HTMLDivElement>;
}

/**
 * Country-specific visual features
 */
export interface CountryVisualFeatures {
  /** Austria has red stripes */
  hasRedStripes?: boolean;
  /** Color for right band (France, Italy) */
  rightBandColor?: string;
  /** Text color for right band */
  rightBandTextColor?: string;
  /** Custom border color */
  borderColor?: string;
}

/**
 * Abstract base class with common functionality.
 * Countries can extend this instead of implementing the full interface.
 */
export abstract class BaseCountryStrategy<T extends PlateConfig> implements CountryStrategy<T> {
  abstract readonly code: CountryCode;
  abstract readonly flag: string;
  
  // Default implementations - can be overridden
  readonly hasEUBand: boolean = true;
  readonly hasRightBand: boolean = false;
  
  abstract getDefaultConfig(): T;
  abstract renderPlateContent(config: T, scale: number, options: PlateRenderOptions): React.ReactNode;
  abstract renderFormFields(config: T, onChange: (config: T) => void, translations: Record<string, string>): React.ReactNode;
  abstract serializeConfig(config: T): URLSearchParams;
  abstract parseConfig(params: URLSearchParams): Partial<T>;
  abstract generateFilename(config: T): string;
  
  getDefaultColors(): { fontColor: string; backgroundColor: string } {
    return { fontColor: '#000000', backgroundColor: '#FFFFFF' };
  }
  
  getDimensions(_config: T): PlateDimensions {
    return { width: 520, height: 110 };
  }
  
  validateConfig(_config: T): string[] {
    return [];
  }
  
  getFontFamily(): string {
    return 'EuroPlate, sans-serif';
  }
  
  getVisualFeatures(): CountryVisualFeatures {
    return {};
  }
}

/**
 * Helper type for creating a strategy class
 */
export type CountryStrategyClass<T extends PlateConfig = PlateConfig> = new () => CountryStrategy<T>;
