// ========== Country-Specific Configuration Types ==========
// Using discriminated unions for type-safe country configs

import {
  PlateVisuals,
  CountryCode,
  GermanState,
  AustrianState,
  SwissCanton,
  createDefaultVisuals,
} from './core';

// ========== Germany Config ==========
export type GermanPlateSuffix = '' | 'E' | 'H';

export interface SeasonalPlate {
  startMonth: number;  // 1-12
  endMonth: number;    // 1-12
}

export interface GermanyConfig {
  country: 'D';
  visuals: PlateVisuals;
  cityCode: string;
  letters: string;
  numbers: string;
  suffix: GermanPlateSuffix;
  state: GermanState;
  city: string;
  showStatePlakette: boolean;
  showHUPlakette: boolean;
  huYear: number;
  huMonth: number;
  seasonalPlate: SeasonalPlate | null;
}

// ========== Austria Config ==========
export interface AustriaConfig {
  country: 'A';
  visuals: PlateVisuals;
  cityCode: string;
  numbers: string;
  endLetters: string;
  state: AustrianState;
}

// ========== Switzerland Config ==========
export interface SwitzerlandConfig {
  country: 'CH';
  visuals: PlateVisuals;
  canton: SwissCanton;
  numbers: string;
}

// ========== Denmark Config ==========
export interface DenmarkConfig {
  country: 'DK';
  visuals: PlateVisuals;
  letters: string;
  numbers1: string;
  numbers2: string;
  showCoatOfArms: boolean;
}

// ========== United Kingdom Config ==========
export interface UKConfig {
  country: 'GB';
  visuals: PlateVisuals;
  letters: string;
  numbers: string;
  platePosition: 'front' | 'rear';
  showSideBand: boolean;
  sideBandStyle: 'gb' | 'union' | 'eng' | 'sco' | 'wal' | 'cy' | 'none';
}

// ========== Norway Config ==========
export interface NorwayConfig {
  country: 'N';
  visuals: PlateVisuals;
  letters: string;
  numbers: string;
  isEV: boolean;
}

// ========== Sweden Config ==========
export interface SwedenConfig {
  country: 'S';
  visuals: PlateVisuals;
  letters: string;
  numbers: string;
}

// ========== Liechtenstein Config ==========
export interface LiechtensteinConfig {
  country: 'FL';
  visuals: PlateVisuals;
  letters: string;
  numbers: string;
}

// ========== Hungary Config ==========
export interface HungaryConfig {
  country: 'H';
  visuals: PlateVisuals;
  letters: string;
  numbers: string;
  showCoatOfArms: boolean;
}

// ========== Slovakia Config ==========
export interface SlovakiaConfig {
  country: 'SK';
  visuals: PlateVisuals;
  districtCode: string;
  numbers: string;
  letters: string;
  showCoatOfArms: boolean;
}

// ========== France Config ==========
export interface FranceConfig {
  country: 'F';
  visuals: PlateVisuals;
  letters1: string;
  numbers: string;
  letters2: string;
  department: string;
  regionLogo: string;
}

// ========== Italy Config ==========
export interface ItalyConfig {
  country: 'I';
  visuals: PlateVisuals;
  letters1: string;
  numbers: string;
  letters2: string;
  province: string;
  year: string;
}

// ========== Generic EU Config (simple text plates) ==========
// For: Belgium, Netherlands, Luxembourg, Cyprus, Poland, Czech Republic,
// Romania, Bulgaria, Croatia, Slovenia, Greece, Estonia, Finland,
// Latvia, Lithuania, Ireland, Malta, Spain, Portugal
export type GenericEUCountry = 
  | 'B' | 'NL' | 'L' | 'CY' | 'PL' | 'CZ' | 'RO' | 'BG' 
  | 'HR' | 'SLO' | 'GR' | 'EST' | 'FIN' | 'LV' | 'LT' 
  | 'IRL' | 'M' | 'E' | 'P';

export interface GenericEUConfig {
  country: GenericEUCountry;
  visuals: PlateVisuals;
  letters: string;
  numbers: string;
  plateText?: string;
}

// ========== Discriminated Union of All Configs ==========
export type PlateConfig =
  | GermanyConfig
  | AustriaConfig
  | SwitzerlandConfig
  | DenmarkConfig
  | UKConfig
  | NorwayConfig
  | SwedenConfig
  | LiechtensteinConfig
  | HungaryConfig
  | SlovakiaConfig
  | FranceConfig
  | ItalyConfig
  | GenericEUConfig;

// ========== Type Guards ==========
export function isGermanyConfig(config: PlateConfig): config is GermanyConfig {
  return config.country === 'D';
}

export function isAustriaConfig(config: PlateConfig): config is AustriaConfig {
  return config.country === 'A';
}

export function isSwitzerlandConfig(config: PlateConfig): config is SwitzerlandConfig {
  return config.country === 'CH';
}

export function isDenmarkConfig(config: PlateConfig): config is DenmarkConfig {
  return config.country === 'DK';
}

export function isUKConfig(config: PlateConfig): config is UKConfig {
  return config.country === 'GB';
}

export function isNorwayConfig(config: PlateConfig): config is NorwayConfig {
  return config.country === 'N';
}

export function isSwedenConfig(config: PlateConfig): config is SwedenConfig {
  return config.country === 'S';
}

export function isLiechtensteinConfig(config: PlateConfig): config is LiechtensteinConfig {
  return config.country === 'FL';
}

export function isHungaryConfig(config: PlateConfig): config is HungaryConfig {
  return config.country === 'H';
}

export function isSlovakiaConfig(config: PlateConfig): config is SlovakiaConfig {
  return config.country === 'SK';
}

export function isFranceConfig(config: PlateConfig): config is FranceConfig {
  return config.country === 'F';
}

export function isItalyConfig(config: PlateConfig): config is ItalyConfig {
  return config.country === 'I';
}

export function isGenericEUConfig(config: PlateConfig): config is GenericEUConfig {
  const genericCountries: CountryCode[] = [
    'B', 'NL', 'L', 'CY', 'PL', 'CZ', 'RO', 'BG',
    'HR', 'SLO', 'GR', 'EST', 'FIN', 'LV', 'LT',
    'IRL', 'M', 'E', 'P'
  ];
  return genericCountries.includes(config.country);
}

// ========== Helper to get country code from config ==========
export function getCountryCode(config: PlateConfig): CountryCode {
  return config.country;
}
