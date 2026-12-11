import { build } from 'esbuild';
import { writeFile } from 'node:fs/promises';

const { outputFiles } = await build({
  entryPoints: ['scene3d.js'],
  bundle: true,
  format: 'iife',
  globalName: 'EmberScene',
  minify: true,
  legalComments: 'inline',
  target: 'es2022',
  write: false,
});

// Three's multi-line shaders retain some mixed indentation after minifying.
// Normalise those lines so the checked-in bundle passes git diff --check.
const bundle = outputFiles[0].text.replace(/^[ \t]+$|^ +\t+/gm, line => line.includes(' ') && line.includes('\t') ? '\t' : '');
await writeFile(new URL('../static/scene3d.js', import.meta.url), bundle);
