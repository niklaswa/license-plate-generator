/**
 * Countries module - exports all country strategies
 * 
 * This is the main entry point for country-specific plate implementations.
 * Each country strategy handles:
 * - Default configuration
 * - Plate rendering
 * - Form fields for customization
 * - URL serialization/parsing
 * - Validation
 */

// Export base classes and types
export type { CountryStrategy, PlateRenderOptions } from './base';
export { BaseCountryStrategy } from './base';
export { countryRegistry, getCountryStrategy, getAllCountryCodes, registerCountry } from './registry';

// Import and re-export specific country strategies
export { default as germanyStrategy, GermanyStrategy } from './germany';
export { default as austriaStrategy, AustriaStrategy } from './austria';
export { default as switzerlandStrategy, SwitzerlandStrategy } from './switzerland';
export { default as denmarkStrategy, DenmarkStrategy } from './denmark';
export { default as ukStrategy, UKStrategy } from './uk';
export { default as norwayStrategy, NorwayStrategy } from './norway';
export { default as swedenStrategy, SwedenStrategy } from './sweden';
export { default as liechtensteinStrategy, LiechtensteinStrategy } from './liechtenstein';
export { default as hungaryStrategy, HungaryStrategy } from './hungary';
export { default as slovakiaStrategy, SlovakiaStrategy } from './slovakia';
export { default as franceStrategy, FranceStrategy } from './france';
export { default as italyStrategy, ItalyStrategy } from './italy';
export { genericEUStrategies, GenericEUStrategy } from './generic-eu';
