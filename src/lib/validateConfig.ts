import { COUNTRIES, DANISH_PLATE_TYPES, DANISH_VARIANTS, PLATE_STYLES, PLATE_SUFFIXES, PLATE_TYPES, PLATE_WIDTHS, VALID_STATES_BY_COUNTRY, type PlateConfig } from '../types/plate';

function isValidHexColor(color: string): boolean {
  return /^#[0-9A-Fa-f]{6}$/.test(color);
}

export function validateConfig(config: Partial<PlateConfig>): string[] {
  const errors: string[] = [];

  if (!config.country) {
    errors.push('Country (--country, -c) is required.');
    return errors;
  }

  if (!COUNTRIES.includes(config.country)) {
    errors.push(`Invalid country "${config.country}". Valid: ${COUNTRIES.join(', ')}`);
  }

  if (config.plateStyle && !PLATE_STYLES.includes(config.plateStyle)) {
    errors.push(`Invalid plate style "${config.plateStyle}". Valid: ${PLATE_STYLES.join(', ')}`);
  }

  if (config.width && !PLATE_WIDTHS.includes(config.width)) {
    errors.push(`Invalid width "${config.width}". Valid: ${PLATE_WIDTHS.join(', ')}`);
  }

  if (config.suffix !== undefined && !PLATE_SUFFIXES.includes(config.suffix)) {
    errors.push(`Invalid suffix "${config.suffix}". Valid: E (electric), H (historic), or empty.`);
  }

  if (config.plateType && !PLATE_TYPES.includes(config.plateType)) {
    errors.push(`Invalid plate type "${config.plateType}". Valid: ${PLATE_TYPES.join(', ')}`);
  }

  if (config.danishVariant && !DANISH_VARIANTS.includes(config.danishVariant)) {
    errors.push(`Invalid Danish variant "${config.danishVariant}". Valid: ${DANISH_VARIANTS.join(', ')}`);
  }

  if (config.danishPlateType && !DANISH_PLATE_TYPES.includes(config.danishPlateType)) {
    errors.push(`Invalid Danish plate type "${config.danishPlateType}". Valid: ${DANISH_PLATE_TYPES.join(', ')}`);
  }

  if (config.fontColor && !isValidHexColor(config.fontColor)) {
    errors.push(`Invalid font color "${config.fontColor}". Must be hex format like #000000.`);
  }

  if (config.backgroundColor && !isValidHexColor(config.backgroundColor)) {
    errors.push(`Invalid background color "${config.backgroundColor}". Must be hex format like #FFFFFF.`);
  }

  if (config.huMonth !== undefined && (config.huMonth < 1 || config.huMonth > 12)) {
    errors.push(`Invalid HU month "${config.huMonth}". Must be 1-12.`);
  }

  if (config.seasonalPlate) {
    if (config.seasonalPlate.startMonth < 1 || config.seasonalPlate.startMonth > 12) {
      errors.push(`Invalid seasonal start month. Must be 1-12.`);
    }
    if (config.seasonalPlate.endMonth < 1 || config.seasonalPlate.endMonth > 12) {
      errors.push(`Invalid seasonal end month. Must be 1-12.`);
    }
  }

  // State/canton validation for countries that have a known set of valid values
  if (config.state) {
    const validStates = VALID_STATES_BY_COUNTRY[config.country];
    if (validStates && !validStates.includes(config.state as string)) {
      errors.push(`Invalid state "${config.state}" for country "${config.country}". Valid: ${validStates.join(', ')}`);
    }
  }

  return errors;
}
