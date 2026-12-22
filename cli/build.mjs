import { cp, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outdir = path.join(root, 'out-cli');

/** Swaps the modules that need a browser for their versions in cli/node. */
const nodeModules = {
  name: 'node-modules',
  setup({ onResolve }) {
    onResolve({ filter: /^\.\/(files|shadeInWorker)$/ }, ({ path: name, importer }) =>
      path.dirname(importer) === path.join(root, 'src/lib/render') ? { path: path.join(root, 'cli/node', `${name}.ts`) } : undefined);
  },
};

await rm(outdir, { recursive: true, force: true });
await build({
  entryPoints: [path.join(root, 'cli/index.ts'), path.join(root, 'cli/worker.ts')],
  outdir,
  outExtension: { '.js': '.mjs' },
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  external: ['@napi-rs/canvas'],
  banner: { js: '#!/usr/bin/env node' },
  plugins: [nodeModules],
  logLevel: 'warning',
});
for (const folder of ['coa', 'flags', 'fonts']) await cp(path.join(root, 'public', folder), path.join(outdir, folder), { recursive: true });
