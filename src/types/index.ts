// Re-export all types from a single entry point

// Core types
export {
  type PlateWidth,
  type PlateStyle,
  type PlateVisuals,
  type PlateDimensions,
  type CountryCode,
  type GermanState,
  type AustrianState,
  type SwissCanton,
  createDefaultVisuals,
  COUNTRY_FLAGS,
  GERMAN_STATE_NAMES,
  AUSTRIAN_STATE_NAMES,
  SWISS_CANTON_NAMES,
} from './core';

// Config types
export {
  type GermanPlateSuffix,
  type SeasonalPlate,
  type GermanyConfig,
  type AustriaConfig,
  type SwitzerlandConfig,
  type DenmarkConfig,
  type UKConfig,
  type NorwayConfig,
  type SwedenConfig,
  type LiechtensteinConfig,
  type HungaryConfig,
  type SlovakiaConfig,
  type FranceConfig,
  type ItalyConfig,
  type GenericEUCountry,
  type GenericEUConfig,
  type PlateConfig,
  // Type guards
  isGermanyConfig,
  isAustriaConfig,
  isSwitzerlandConfig,
  isDenmarkConfig,
  isUKConfig,
  isNorwayConfig,
  isSwedenConfig,
  isLiechtensteinConfig,
  isHungaryConfig,
  isSlovakiaConfig,
  isFranceConfig,
  isItalyConfig,
  isGenericEUConfig,
  getCountryCode,
} from './configs';

// Legacy compatibility - will be removed after migration
export type {
  PlateWidth as LegacyPlateWidth,
  PlateSuffix,
  PlateStyle as LegacyPlateStyle,
  PlateType,
  DanishVariant as LegacyDanishVariant,
  DanishPlateType as LegacyDanishPlateType,
  SeasonalPlate as LegacySeasonalPlate,
  Country,
  PlateConfig as LegacyPlateConfig,
  GermanPlateConfig,
  HungarianState,
  SlovakState,
  LiechtensteinState,
  AustrianState as LegacyAustrianState,
  GermanState as LegacyGermanState,
  SwissCanton as LegacySwissCanton,
} from './plate';

export {
  PLATE_STYLE_NAMES,
  EU_COUNTRY_NAMES,
  AUSTRIAN_STATE_NAMES as LEGACY_AUSTRIAN_STATE_NAMES,
  STATE_NAMES,
  SWISS_CANTON_NAMES as LEGACY_SWISS_CANTON_NAMES,
} from './plate';
