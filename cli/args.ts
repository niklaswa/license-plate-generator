import { readFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { parseArgs, type ParseArgsConfig } from 'node:util';
import {
  COUNTRY_CODES, DANISH_SIZES, FONT_CHOICES, PLATE_EFFECTS, PLATE_STYLES, PLATE_WIDTHS, type PlateConfig,
} from '../src/lib/plate/types';
import { CliError } from './errors';

export const HELP = `
license-plate-gen: create license plate images on the command line.

Usage:
  license-plate-gen -c <country> [options] [-o <file.png>]
  license-plate-gen --batch <file.json> [--outdir <folder>]

Plate:
  -c, --country <code>       ${wrap(COUNTRY_CODES)}
      --city-code <text>     District in front of the emblem (D, A, H, HR, SK): M
      --letters <text>       Letters (D): AB
      --numbers <text>       Numbers (D, CH): 1234
      --text <text>          Everything else: "AB12 CDE"
      --suffix <E|H>         Electric or historic (D)
      --state <code>         State or canton (D, A, CH): BY, W, ZH
                             Region or town (F, SLO): BRE, LJ
                             Special plates (FIN, GB, I): AX, SCO, BZ
      --city <name>          City on the registration seal (D)
      --hu                   With the sticker of former years (EST, LT, N, S)
      --hu-year <year>       Sticker (D, CZ, EST, LT, N, S)
      --hu-month <1-12>      Sticker (D, CZ, EST, LT, S)
      --season <from-to>     Months of a seasonal plate (D): 4-10
      --right-band-text <text>  Right band (F, I): 75, RM
      --right-band-year <yy>    Right band (I): 27
      --personalized         Without the official spacing (S, DK)
      --uk-flag              Flag on the left band (GB), see --state for others
      --ev                   Green strip for electric cars (GB)
      --danish-variant <classic|eu>
      --danish-plate-type <${DANISH_SIZES.join('|')}>
      --no-plakette          Without coat of arms or registration seal
      --no-hu                Without inspection sticker

Look:
      --style <name>         ${wrap(PLATE_STYLES)}
      --effects <a,b>        ${wrap(PLATE_EFFECTS)}
      --font <name>          ${wrap(FONT_CHOICES)}
      --width <name>         ${PLATE_WIDTHS.join(', ')}
      --font-color <#hex>
      --bg-color <#hex>

Output:
  -o, --output <file>        Default: plate.png, "-" writes the image to stdout
      --base64               Write the image as base64 to stdout
  -s, --scale <1-10>         Pixels per millimetre, default: 3

JSON:
      --config <json>        Plate settings as JSON, options take precedence
      --config-file <file>   The same from a file
      --batch <file>         Many plates: [{ "filename", "config", "scale"? }, ...]
      --outdir <folder>      Folder for the batch, default: current folder
      --concurrency <n>      Threads for the batch, default: one per processor core, at most 8

  -h, --help
`.trim();

function wrap(values: readonly string[]): string {
  const lines = [''];
  for (const value of values) {
    if (lines[lines.length - 1].length + value.length > 60) lines.push('');
    lines[lines.length - 1] += `${value}, `;
  }
  return lines.map((line) => line.trimEnd()).join(`\n${' '.repeat(29)}`).replace(/,$/, '');
}

const OPTIONS = {
  help: { type: 'boolean', short: 'h' },
  country: { type: 'string', short: 'c' },
  'city-code': { type: 'string' },
  letters: { type: 'string' },
  numbers: { type: 'string' },
  text: { type: 'string' },
  suffix: { type: 'string' },
  state: { type: 'string' },
  city: { type: 'string' },
  hu: { type: 'boolean' },
  'hu-year': { type: 'string' },
  'hu-month': { type: 'string' },
  season: { type: 'string' },
  'right-band-text': { type: 'string' },
  'right-band-year': { type: 'string' },
  personalized: { type: 'boolean' },
  'uk-flag': { type: 'boolean' },
  ev: { type: 'boolean' },
  'danish-variant': { type: 'string' },
  'danish-plate-type': { type: 'string' },
  'no-plakette': { type: 'boolean' },
  'no-hu': { type: 'boolean' },
  style: { type: 'string' },
  effects: { type: 'string' },
  font: { type: 'string' },
  width: { type: 'string' },
  'font-color': { type: 'string' },
  'bg-color': { type: 'string' },
  output: { type: 'string', short: 'o' },
  base64: { type: 'boolean' },
  scale: { type: 'string', short: 's' },
  config: { type: 'string' },
  'config-file': { type: 'string' },
  batch: { type: 'string' },
  outdir: { type: 'string' },
  concurrency: { type: 'string' },
} as const satisfies ParseArgsConfig['options'];

export interface Arguments {
  help: boolean;
  /** Not checked yet, see settings.ts. */
  settings: { [K in keyof PlateConfig]?: unknown };
  output: string;
  base64: boolean;
  scale: number;
  batch: string | undefined;
  outdir: string;
  concurrency: number;
}

export function readArguments(argv: string[]): Arguments {
  const values = parse(argv);
  const json = values['config-file'] !== undefined ? readJson(values['config-file']) : parseJson(values.config ?? '{}', '--config');
  if (typeof json !== 'object' || json === null || Array.isArray(json)) throw new CliError('The plate settings must be a JSON object.');

  const settings: Arguments['settings'] = {
    country: values.country,
    code: values['city-code'],
    letters: values.letters,
    numbers: values.numbers,
    text: values.text,
    suffix: values.suffix,
    region: values.state,
    city: values.city,
    inspectionYear: toNumber(values['hu-year']),
    inspectionMonth: toNumber(values['hu-month']),
    season: values.season === undefined ? undefined : readSeason(values.season),
    rightBand: values['right-band-text'],
    bandYear: values['right-band-year'],
    personalized: values.personalized,
    ukFlag: values['uk-flag'],
    evStrip: values.ev,
    danishClassic: readDanishVariant(values['danish-variant']),
    danishSize: values['danish-plate-type'],
    showEmblem: values['no-plakette'] ? false : undefined,
    showInspection: values['no-hu'] ? false : values.hu,
    style: values.style,
    effects: values.effects?.split(',').map((effect) => effect.trim()),
    font: values.font,
    width: values.width,
    textColor: values['font-color'],
    backgroundColor: values['bg-color'],
  };
  // Leave out what isn't set, so that the JSON and the country's defaults apply.
  const given = Object.fromEntries(Object.entries(settings).filter(([, value]) => value !== undefined));

  return {
    help: values.help ?? false,
    settings: { ...json, ...given },
    output: values.output ?? 'plate.png',
    base64: values.base64 ?? false,
    scale: values.scale === undefined ? 3 : readScale(Number(values.scale), '--scale'),
    batch: values.batch,
    outdir: values.outdir ?? '.',
    concurrency: readConcurrency(values.concurrency),
  };
}

function parse(argv: string[]) {
  try {
    return parseArgs({ args: argv, options: OPTIONS }).values;
  } catch (error) {
    throw new CliError(`${(error as Error).message}\nUse --help to see all options.`);
  }
}

export function readJson(file: string): unknown {
  let content: string;
  try {
    content = readFileSync(file, 'utf8');
  } catch (error) {
    throw new CliError(`Could not read ${file}: ${(error as Error).message}`);
  }
  return parseJson(content, file);
}

function parseJson(value: string, source: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    throw new CliError(`${source} is not valid JSON.`);
  }
}

export function readScale(value: unknown, name: string): number {
  if (typeof value !== 'number' || !(value >= 1 && value <= 10)) throw new CliError(`${name} must be a number between 1 and 10.`);
  return value;
}

function readConcurrency(value: string | undefined): number {
  if (value === undefined) return Math.min(8, availableParallelism());
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1) throw new CliError('--concurrency must be a positive integer.');
  return number;
}

const toNumber = (value: string | undefined) => (value === undefined ? undefined : Number(value));

function readSeason(value: string) {
  const [, start, end] = value.match(/^(\d{1,2})-(\d{1,2})$/) ?? [];
  if (!start) throw new CliError(`Invalid season "${value}". It must look like 4-10.`);
  return { start: Number(start), end: Number(end) };
}

function readDanishVariant(value: string | undefined): boolean | undefined {
  if (value === undefined) return undefined;
  if (value !== 'classic' && value !== 'eu') throw new CliError(`Invalid Danish variant "${value}". Valid: classic, eu`);
  return value === 'classic';
}
