// Builds the Vercel deployment with the Build Output API (v3):
//   static site  -> .vercel/output/static            (apps/web)
//   function     -> .vercel/output/functions/api/ai/adapt.func  (@smart/ai-server, bundled)
// Docs: https://vercel.com/docs/build-output-api/v3
import { execSync } from 'node:child_process';
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';

const out = '.vercel/output';
rmSync(out, { recursive: true, force: true });

execSync('pnpm nx build @smart/web --skip-nx-cache', {
  stdio: 'inherit',
  env: { ...process.env, BASE_PATH: '/' },
});
cpSync('apps/web/dist', `${out}/static`, { recursive: true });

const fnDir = `${out}/functions/api/ai/adapt.func`;
mkdirSync(fnDir, { recursive: true });
await build({
  entryPoints: ['tools/vercel/adapt-function.ts'],
  outfile: `${fnDir}/index.mjs`,
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  // Some deps still call require(); give ESM bundles a working one.
  banner: {
    js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);",
  },
  // tools/ is not a workspace package: point straight at the library source.
  alias: { '@smart/ai-server': './packages/ai-server/src/index.ts' },
  logLevel: 'info',
});
writeFileSync(
  `${fnDir}/.vc-config.json`,
  JSON.stringify(
    {
      runtime: 'nodejs22.x',
      handler: 'index.mjs',
      launcherType: 'Nodejs',
      shouldAddHelpers: true,
    },
    null,
    2,
  ),
);
writeFileSync(
  `${out}/config.json`,
  JSON.stringify({ version: 3, routes: [{ handle: 'filesystem' }] }, null, 2),
);
console.log('Vercel build output ready in', out);
