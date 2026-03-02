import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { PlateConfig } from '../src/types/plate';
import { CliError } from './error';
import { startServer } from './serve';

type PuppeteerBrowser = Awaited<ReturnType<typeof import('puppeteer')['launch']>>;
type PuppeteerPage = Awaited<ReturnType<PuppeteerBrowser['newPage']>>;

export interface Renderer {
  renderPlate(config: Partial<PlateConfig>, scale: number): Promise<Buffer>;
}

export interface BatchEntry {
  filename: string;
  config: Partial<PlateConfig>;
  scale?: number;
}

export function resolveOutDir(): string {
  const currentDir = path.dirname(fileURLToPath(import.meta.url));

  // Check 1: In built out-cli/ folder, out/ is copied inside
  const buildPath = path.resolve(currentDir, 'web');
  if (fs.existsSync(buildPath)) {
    return buildPath;
  }

  // Check 2: In development (cli/ folder), out/ is in project root
  const devPath = path.resolve(currentDir, '..', 'out');
  if (fs.existsSync(devPath)) {
    return devPath;
  }

  throw new CliError('Static build not found. Run "npm run build" first to generate the out/ directory.');
}

function buildRenderUrl(serverUrl: string, config: Partial<PlateConfig>, scale: number): string {
  const configBase64 = Buffer.from(JSON.stringify(config)).toString('base64');
  return `${serverUrl}/render?config=${encodeURIComponent(configBase64)}&scale=${scale}`;
}

async function screenshotPlateElement(page: PuppeteerPage): Promise<Buffer> {
  const plateElement = await page.$('[data-ready="true"]');
  if (!plateElement) {
    throw new Error('Could not find plate element on render page.');
  }
  const pngBuffer = await plateElement.screenshot({ type: 'png', omitBackground: true });
  return Buffer.from(pngBuffer);
}

function createRenderer(browser: PuppeteerBrowser, serverUrl: string): Renderer {
  return {
    async renderPlate(config, scale) {
      const page = await browser.newPage();
      page.on('console', (msg) => {
        const type = msg.type();
        const text = msg.text();
        if (type === 'error') {
          console.error(`[Browser Error] ${text}`);
        } else if (type === 'warn') {
          console.warn(`[Browser Warn] ${text}`);
        } else {
          // console.log(`[Browser] ${text}`);
        }
      });
      try {
        await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
        await page.goto(buildRenderUrl(serverUrl, config, scale), { waitUntil: 'networkidle0' });
        await page.waitForSelector('[data-ready="true"]', { timeout: 15000 });
        return await screenshotPlateElement(page);
      } finally {
        await page.close();
      }
    },
  };
}

async function launchBrowser() {
  const puppeteer = await import('puppeteer');
  const browser = await puppeteer.launch({
    headless: true,
    args: [
      '--no-sandbox',             // Required in Docker/CI where Chrome can't use its sandbox
      '--disable-setuid-sandbox', // Companion to --no-sandbox for Linux environments without SUID
      '--disable-dev-shm-usage',  // Use /tmp instead of /dev/shm (avoids crashes in memory-constrained containers)
      '--disable-gpu',            // No GPU compositing needed for screenshot-only rendering
    ],
  });
  return browser;
}

export async function withRenderer<T>(webAssetsDir: string, fn: (renderer: Renderer) => Promise<T>): Promise<T> {
  const server = await startServer(webAssetsDir);
  let browser: PuppeteerBrowser | null = null;

  const cleanup = async () => {
    if (browser) {
      const b = browser;
      browser = null;
      await b.close();
    }
    await server.close();
  };

  process.on('SIGINT', cleanup);
  process.on('SIGTERM', cleanup);

  try {
    browser = await launchBrowser();
    return await fn(createRenderer(browser, server.url));
  } finally {
    process.off('SIGINT', cleanup);
    process.off('SIGTERM', cleanup);
    await cleanup();
  }
}
