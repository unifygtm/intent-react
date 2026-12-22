/// <reference types="node" />

import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { buildSync } from 'esbuild';

import packageJson from '../package.json';

const check = process.argv.includes('--check');
const client = '@unifygtm/intent-client';
const root = realpathSync(join('node_modules', client));
const clientPackage: { version: string; module: string } = JSON.parse(
  readFileSync(join(root, 'package.json'), 'utf8'),
);
const clientEntry = join(root, clientPackage.module);
const license = readFileSync('LICENSE', 'utf8');

// Only the verified 1.9.5 bundle can use the checked-in notices for local builds.
// Packing always requires a client that supplies its own license and notices.
const legacy = clientPackage.version === '1.9.5';
if (legacy) {
  assert(!check, 'Install the licensed client (1.9.6 or later) before packing');
  assert.equal(
    createHash('sha256').update(readFileSync(clientEntry, 'utf8')).digest('hex'),
    '4efb06f83533a3c7638349b5fd860c49bc28d05a69ae67c02cdd65750b52ae42',
  );
} else {
  assert.equal(readFileSync(join(root, 'LICENSE'), 'utf8'), license);
}

// The prebuilt client embeds its dependencies. React's lockfile can resolve
// different versions of those packages without changing the embedded code.
const notices = readFileSync(
  legacy ? 'THIRD_PARTY_NOTICES' : join(root, 'THIRD_PARTY_NOTICES'),
  'utf8',
);
assert(notices.trim() && !notices.includes('*/'));
const banner = `/*!\n${license}\n${notices}*/`;

if (check) {
  assert.equal(packageJson.license, 'MIT');
  assert.equal(packageJson.dependencies[client], `^${clientPackage.version}`);
  assert.equal(readFileSync('THIRD_PARTY_NOTICES', 'utf8'), notices);
}

for (const format of ['esm', 'cjs'] as const) {
  const outfile = format === 'esm' ? packageJson.module : packageJson.main;
  const { metafile, outputFiles } = buildSync({
    entryPoints: ['./src/index.ts'],
    bundle: true,
    minify: true,
    platform: 'browser',
    target: ['es6'],
    outfile,
    format,
    external: [...Object.keys(packageJson.devDependencies), 'react'],
    legalComments: 'inline',
    metafile: true,
    write: false,
  });

  const [output] = Object.values(metafile.outputs);
  const bundled = Object.entries(output.inputs)
    .filter(([input, info]) => info.bytesInOutput && !input.startsWith('src/'))
    .map(([input]) => realpathSync(input));
  assert.deepEqual(bundled, [clientEntry], 'Review bundled dependency notices');
  assert(output.imports.some((item) => item.external && item.path === 'react'));

  const javascript = (legacy ? banner + '\n' : '') + outputFiles[0].text;
  assert.equal(
    javascript.split(banner).length,
    2,
    `Expected one license banner in ${outfile}`,
  );
  if (check) {
    assert(readFileSync(outfile, 'utf8') === javascript, `Rebuild ${outfile}`);
  } else {
    mkdirSync(dirname(outfile), { recursive: true });
    writeFileSync(outfile, javascript);
  }
}

if (!check && !legacy) writeFileSync('THIRD_PARTY_NOTICES', notices);
