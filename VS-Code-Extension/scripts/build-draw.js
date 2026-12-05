#!/usr/bin/env node
// Builds the webview bundle of the .draw diagram editor into media/draw/:
// src/draw/main.jsx (React + Excalidraw) as code-split ES modules, the Excalidraw
// fonts it loads at runtime (without the 12 MB CJK font), and the third-party licences.
'use strict';
const path = require('path');
const fs = require('fs');
const esbuild = require('esbuild');

const root = path.join(__dirname, '..');
const out = path.join(root, 'media', 'draw');
const excalidraw = path.join(root, 'node_modules', '@excalidraw', 'excalidraw');
const SKIPPED_FONTS = new Set(['Xiaolai']); // CJK fallback: text falls back to the system font

// The npm package of Excalidraw ships no LICENSE file; this is the MIT licence of
// github.com/excalidraw/excalidraw, reproduced as its terms require.
const EXCALIDRAW_LICENSE = `MIT License

Copyright (c) 2020 Excalidraw

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`;

async function main() {
  fs.rmSync(out, { recursive: true, force: true });
  await esbuild.build({
    entryPoints: [path.join(root, 'src', 'draw', 'main.jsx')],
    bundle: true,
    minify: true,
    format: 'esm',
    splitting: true,
    outdir: out,
    conditions: ['production'],
    define: { 'process.env.NODE_ENV': '"production"' },
    loader: { '.woff2': 'file', '.ttf': 'file' },
    logLevel: 'warning',
    legalComments: 'none',
  });

  const fontsSrc = path.join(excalidraw, 'dist', 'prod', 'fonts');
  for (const family of fs.readdirSync(fontsSrc)) {
    if (SKIPPED_FONTS.has(family)) continue;
    fs.cpSync(path.join(fontsSrc, family), path.join(out, 'fonts', family), { recursive: true });
  }

  const licences = ['== @excalidraw/excalidraw ==\n\n' + EXCALIDRAW_LICENSE].concat([
    ['react', path.join(root, 'node_modules', 'react', 'LICENSE')],
    ['react-dom', path.join(root, 'node_modules', 'react-dom', 'LICENSE')],
  ].map(([name, file]) => {
    if (!fs.existsSync(file)) throw new Error('licence file missing: ' + file);
    return '== ' + name + ' ==\n\n' + fs.readFileSync(file, 'utf8').trim();
  }));
  fs.writeFileSync(path.join(out, 'THIRD_PARTY_LICENSES.txt'),
    'The .draw diagram editor bundles the following MIT-licensed packages.\n\n' + licences.join('\n\n') + '\n');

  const size = fs.readdirSync(out).filter((f) => f.endsWith('.js'))
    .reduce((sum, f) => sum + fs.statSync(path.join(out, f)).size, 0);
  console.log('draw bundle: ' + (size / 1024 / 1024).toFixed(1) + ' MB of JS in media/draw/');
}

main().catch((e) => { console.error(e); process.exit(1); });
