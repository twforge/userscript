// Builds preview/dossier.js from preview/dossier.ts: the dossier's building blocks with sample data, to look at in a
// browser without the game or a backend. Not part of the released script.

import * as esbuild from 'esbuild';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

await esbuild.build({
  absWorkingDir: root,
  entryPoints: ['preview/dossier.ts'],
  outfile: 'preview/dossier.js',
  bundle: true,
  format: 'iife',
  target: 'es2022',
  charset: 'utf8',
});
console.log('[twforge] built preview/dossier.js; open preview/dossier.html in a browser');
