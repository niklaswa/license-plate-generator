import { parseArgs as nodeParseArgs } from 'node:util';
import { COUNTRIES, PLATE_STYLES, type PlateConfig } from '../src/types/plate';
import { CliError } from './error';
import { readJsonFile } from './util';

export const HELP_TEXT = `
license-plate-gen — Generate license plate PNG images from the command line.

Usage:
  license-plate-gen [options] -o <output.png>
  license-plate-gen --batch <file.json> --outdir <folder>

Single plate options:
  --country, -c       Country code (required): ${COUNTRIES.join(', ')}
  --city-code          City/district code: M, B, HH, etc.
  --letters            Letter group: AB, XY, etc.
  --numbers            Number group: 1234
  --text               Plate text (non-German plates): AB12CDE
  --suffix             E (electric) or H (historic)
  --style              Plate style: ${PLATE_STYLES.join(', ')}
  --state              State/canton code: BY, NW, ZH, etc.
  --font-color         Hex color for text: #000000
  --bg-color           Hex color for background: #FFFFFF
  --width              Plate width: standard or compact
  --right-band-text    Right band text (France/Italy): 75, RM, etc.
  --uk-flag            Show UK flag on left band
  --ev                 Electric vehicle (green band for UK)
  --danish-variant     Danish variant: classic or eu
  --danish-plate-type  Danish plate type: type1 or type3
  --no-plakette        Hide state plakette
  --no-hu              Hide HU plakette
  --scale, -s          Render scale 1-10 (default: 3, higher = larger image)
  --output, -o         Output file path (default: plate.png)
  --base64             Output PNG as base64 string to stdout
  --config             Full config as JSON string
  --config-file        Path to JSON config file

Batch mode:
  --batch              Path to JSON file with array of { filename, config, scale? }
  --outdir             Output directory for batch mode (default: current directory)
  --concurrency        Number of parallel renders in batch mode (default: 4)

General:
  --help, -h           Show this help

Examples:
  # Single plate
  license-plate-gen -c D --city-code M --letters AB --numbers 1234 -o german.png

  # Batch mode — generate multiple plates at once
  license-plate-gen --batch plates.json --outdir ./output

  # plates.json format:
  # [
  #   { "filename": "german.png", "config": { "country": "D", "cityCode": "M", "letters": "AB", "numbers": "1234" } },
  #   { "filename": "dutch.png", "config": { "country": "NL", "plateText": "AB-123-C" } },
  #   { "filename": "uk.png", "scale": 5, "config": { "country": "GB", "plateText": "AB12 CDE", "showUKFlag": true } }
  # ]
`.trim();

const FLAG_TO_CONFIG: Record<string, keyof PlateConfig> = {
  country: 'country',
  'city-code': 'cityCode',
  letters: 'letters',
  numbers: 'numbers',
  text: 'plateText',
  suffix: 'suffix',
  style: 'plateStyle',
  state: 'state',
  'font-color': 'fontColor',
  'bg-color': 'backgroundColor',
  width: 'width',
  'right-band-text': 'rightBandText',
  'danish-variant': 'danishVariant',
  'danish-plate-type': 'danishPlateType',
};

const BOOLEAN_FLAGS: Record<string, { key: keyof PlateConfig; value: boolean }> = {
  'uk-flag': { key: 'showUKFlag', value: true },
  ev: { key: 'isEV', value: true },
  'no-plakette': { key: 'showStatePlakette', value: false },
  'no-hu': { key: 'showHUPlakette', value: false },
};

const OPTIONS: Record<string, { type: 'string' | 'boolean'; short?: string }> = {
  help: { type: 'boolean', short: 'h' },
  country: { type: 'string', short: 'c' },
  'city-code': { type: 'string' },
  letters: { type: 'string' },
  numbers: { type: 'string' },
  text: { type: 'string' },
  suffix: { type: 'string' },
  style: { type: 'string' },
  state: { type: 'string' },
  'font-color': { type: 'string' },
  'bg-color': { type: 'string' },
  width: { type: 'string' },
  'right-band-text': { type: 'string' },
  'uk-flag': { type: 'boolean' },
  ev: { type: 'boolean' },
  'danish-variant': { type: 'string' },
  'danish-plate-type': { type: 'string' },
  'no-plakette': { type: 'boolean' },
  'no-hu': { type: 'boolean' },
  scale: { type: 'string', short: 's' },
  output: { type: 'string', short: 'o' },
  base64: { type: 'boolean' },
  config: { type: 'string' },
  'config-file': { type: 'string' },
  batch: { type: 'string' },
  outdir: { type: 'string' },
  concurrency: { type: 'string' },
};

type Values = Record<string, string | boolean | undefined>;

export interface CliArgs {
  config: Partial<PlateConfig>;
  output: string;
  scale: number;
  base64: boolean;
  batch: string | null;
  outdir: string;
  concurrency: number;
  help: boolean;
}

function tokenize(argv: string[]): Values {
  try {
    return nodeParseArgs({ args: argv.slice(2), options: OPTIONS, strict: true }).values as Values;
  } catch (err) {
    throw new CliError(`${(err as Error).message}\nUse --help to see available options.`);
  }
}

function collectStringFlags(values: Values): Partial<PlateConfig> {
  return Object.entries(FLAG_TO_CONFIG)
    .filter(([flag]) => values[flag] !== undefined)
    .reduce((config, [flag, configKey]) => ({ ...config, [configKey]: values[flag] }), {} as Partial<PlateConfig>);
}

function collectBooleanFlags(values: Values): Partial<PlateConfig> {
  return Object.entries(BOOLEAN_FLAGS)
    .filter(([flag]) => values[flag])
    .reduce((config, [, { key, value }]) => ({ ...config, [key]: value }), {} as Partial<PlateConfig>);
}

function parseJsonFlag(json: string): Partial<PlateConfig> {
  try {
    return JSON.parse(json);
  } catch {
    throw new CliError('--config value is not valid JSON.');
  }
}

function buildConfig(values: Values): Partial<PlateConfig> {
  return {
    ...collectStringFlags(values),
    ...collectBooleanFlags(values),
    ...(values.config ? parseJsonFlag(values.config as string) : {}),
    ...(values['config-file'] ? readJsonFile(values['config-file'] as string, 'config file') as Partial<PlateConfig> : {}),
  };
}

function parseScale(raw: string | undefined): number {
  if (raw === undefined) {
    return 3;
  }
  const val = Number(raw);
  if (!Number.isFinite(val) || val < 1 || val > 10) {
    throw new CliError('--scale must be a number between 1 and 10.');
  }
  return val;
}

function parseConcurrency(raw: string | undefined): number {
  if (raw === undefined) {
    return 4;
  }
  const val = Number(raw);
  if (!Number.isInteger(val) || val < 1) {
    throw new CliError('--concurrency must be a positive integer.');
  }
  return val;
}

export function parseArgs(argv: string[]): CliArgs {
  const values = tokenize(argv);

  if (values.help) {
    return { config: {}, output: 'plate.png', scale: 3, base64: false, batch: null, outdir: '.', concurrency: 4, help: true };
  }

  return {
    config: buildConfig(values),
    output: (values.output as string) ?? 'plate.png',
    scale: parseScale(values.scale as string | undefined),
    base64: (values.base64 as boolean) ?? false,
    batch: (values.batch as string) ?? null,
    outdir: (values.outdir as string) ?? '.',
    concurrency: parseConcurrency(values.concurrency as string | undefined),
    help: false,
  };
}
