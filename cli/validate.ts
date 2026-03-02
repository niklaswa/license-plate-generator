import type { PlateConfig } from '../src/types/plate';
import { validateConfig } from '../src/lib/validateConfig';

export function validate(config: Partial<PlateConfig>): string[] {
  return validateConfig(config);
}
