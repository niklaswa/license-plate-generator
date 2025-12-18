// ========== Country Strategy Registry ==========
// Central registry for all country implementations

import { CountryCode, PlateConfig } from '../types';
import { CountryStrategy } from './base';

/**
 * Registry holding all country strategy implementations.
 * Countries register themselves when their modules are imported.
 */
class CountryRegistry {
  private strategies = new Map<CountryCode, CountryStrategy>();
  
  /**
   * Register a country strategy.
   * Called by each country module on import.
   */
  register<T extends PlateConfig>(strategy: CountryStrategy<T>): void {
    if (this.strategies.has(strategy.code)) {
      console.warn(`Country ${strategy.code} is already registered, overwriting.`);
    }
    this.strategies.set(strategy.code, strategy as CountryStrategy);
  }
  
  /**
   * Get a country strategy by code.
   * Throws if not found.
   */
  get<T extends PlateConfig = PlateConfig>(code: CountryCode): CountryStrategy<T> {
    const strategy = this.strategies.get(code);
    if (!strategy) {
      throw new Error(`Country strategy not found for code: ${code}. Make sure to import the country module.`);
    }
    return strategy as CountryStrategy<T>;
  }
  
  /**
   * Check if a country is registered.
   */
  has(code: CountryCode): boolean {
    return this.strategies.has(code);
  }
  
  /**
   * Get all registered country codes.
   */
  getAllCodes(): CountryCode[] {
    return Array.from(this.strategies.keys());
  }
  
  /**
   * Get all registered strategies.
   */
  getAll(): CountryStrategy[] {
    return Array.from(this.strategies.values());
  }
  
  /**
   * Get the number of registered countries.
   */
  get size(): number {
    return this.strategies.size;
  }
}

// Singleton instance
export const countryRegistry = new CountryRegistry();

// Helper functions for easier access
export function getCountryStrategy<T extends PlateConfig = PlateConfig>(code: CountryCode): CountryStrategy<T> {
  return countryRegistry.get<T>(code);
}

export function getAllCountryCodes(): CountryCode[] {
  return countryRegistry.getAllCodes();
}

export function getAllCountryStrategies(): CountryStrategy[] {
  return countryRegistry.getAll();
}

export function isCountryRegistered(code: CountryCode): boolean {
  return countryRegistry.has(code);
}

/**
 * Register a country strategy.
 * Use this to register custom countries or override built-in ones.
 */
export function registerCountry<T extends PlateConfig>(strategy: CountryStrategy<T>): void {
  countryRegistry.register(strategy);
}
