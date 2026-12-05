#!/usr/bin/env node
// Tests for the .draw diagram editor: the file model (drawDocument.js) and the
// webview setup (drawEditor.js, with the `vscode` module stubbed).
// Run:  node test/draw-tests.js
'use strict';
const Module = require('module');
const fs = require('fs');
const path = require('path');

let pass = 0, fail = 0;
function t(name, fn) {
  try { fn(); pass++; console.log('  ✓ ' + name); }
  catch (e) { fail++; console.log('  ✗ ' + name + '\n      ' + e.message); }
}
function eq(actual, expected, what) {
  if (actual !== expected) throw new Error(what + ': esperava ' + JSON.stringify(expected) + ' e veio ' + JSON.stringify(actual));
}
function ok(cond, what) { if (!cond) throw new Error(what); }

const draw = require('../drawDocument');

console.log('Modelo do arquivo .draw');

t('arquivo vazio abre como diagrama vazio', () => {
  const r = draw.parse('   \n');
  ok(r.ok, 'parse falhou');
  eq(r.scene.type, 'excalidraw', 'type');
  eq(r.scene.elements.length, 0, 'elements');
});

t('JSON inválido é recusado com mensagem', () => {
  const r = draw.parse('{ nope');
  ok(!r.ok && /JSON inválido/.test(r.error), JSON.stringify(r));
});

t('tipo diferente de excalidraw é recusado', () => {
  const r = draw.parse('{"type":"outra-coisa","elements":[]}');
  ok(!r.ok && /desconhecido/.test(r.error), JSON.stringify(r));
});

t('elements que não é lista é recusado', () => {
  ok(!draw.parse('{"type":"excalidraw","elements":{}}').ok, 'deveria recusar');
});

t('arquivo do excalidraw.com é aceito', () => {
  const r = draw.parse(JSON.stringify({ type: 'excalidraw', version: 2, source: 'https://excalidraw.com',
    elements: [{ id: 'a', type: 'rectangle' }], appState: { viewBackgroundColor: '#fff', zoom: { value: 2 } }, files: {} }));
  ok(r.ok, 'parse falhou');
  eq(r.scene.elements.length, 1, 'elements');
  eq(r.scene.appState.zoom, undefined, 'zoom não é persistido');
});

const scene = {
  elements: [
    { id: 'r1', type: 'rectangle', x: 0, y: 0 },
    { id: 'gone', type: 'ellipse', isDeleted: true },
    { id: 'img', type: 'image', fileId: 'f1' },
  ],
  appState: { viewBackgroundColor: '#fafafa', zoom: { value: 1.5 }, scrollX: 10, activeTool: { type: 'rectangle' } },
  files: { f1: { id: 'f1', dataURL: 'data:image/png;base64,AAAA', mimeType: 'image/png' }, orphan: { id: 'orphan' } },
};

t('serialize descarta elementos apagados e arquivos órfãos', () => {
  const out = JSON.parse(draw.serialize(scene));
  eq(out.elements.length, 2, 'elements');
  eq(Object.keys(out.files).join(','), 'f1', 'files');
});

t('serialize guarda só o estado persistente da tela', () => {
  const out = JSON.parse(draw.serialize(scene));
  eq(JSON.stringify(out.appState), JSON.stringify({ viewBackgroundColor: '#fafafa' }), 'appState');
});

t('grade só é gravada quando está ligada (valores padrão não contam)', () => {
  const off = JSON.parse(draw.serialize({ elements: [], appState: { viewBackgroundColor: '#fff', gridSize: 20, gridStep: 5, gridModeEnabled: false } }));
  eq(JSON.stringify(off.appState), JSON.stringify({ viewBackgroundColor: '#fff' }), 'grade desligada');
  const on = JSON.parse(draw.serialize({ elements: [], appState: { viewBackgroundColor: '#fff', gridSize: 20, gridStep: 5, gridModeEnabled: true } }));
  eq(JSON.stringify(on.appState), JSON.stringify({ viewBackgroundColor: '#fff', gridModeEnabled: true, gridSize: 20, gridStep: 5 }), 'grade ligada');
});

t('serialize é estável (mesma cena, mesmo texto)', () => {
  eq(draw.serialize(scene), draw.serialize(JSON.parse(draw.serialize(scene))), 'ida e volta');
});

t('sameScene ignora formatação e estado de visualização', () => {
  const a = draw.serialize(scene);
  const b = JSON.stringify(Object.assign(JSON.parse(a), { appState: { viewBackgroundColor: '#fafafa', zoom: { value: 3 } } }));
  ok(draw.sameScene(a, b), 'deveriam ser iguais');
  ok(!draw.sameScene(a, draw.serialize(draw.emptyScene())), 'deveriam ser diferentes');
});

// ── webview setup (vscode stubbed) ───────────────────────────────────────────
console.log('Editor de diagramas (webview)');
const vscode = {
  Uri: {
    joinPath: (base, ...parts) => ({ toString: () => base.toString() + '/' + parts.join('/'), fsPath: path.join(base.fsPath, ...parts) }),
    file: (p) => ({ fsPath: p, toString: () => 'file://' + p }),
  },
  workspace: { getConfiguration: () => ({ get: (k, d) => d }) },
  env: { language: 'pt-br' },
  window: {},
  ConfigurationTarget: { Global: 1 },
};
const load = Module._load;
Module._load = function (request) {
  return request === 'vscode' ? vscode : load.apply(this, arguments);
};
const { DrawEditorProvider, excalidrawLang } = require('../drawEditor');
const extRoot = path.join(__dirname, '..');
const provider = new DrawEditorProvider({ extensionUri: vscode.Uri.file(extRoot) });
const webview = { cspSource: 'vscode-resource:', asWebviewUri: (u) => ({ toString: () => 'webview:' + u.toString() }) };
const html = provider.getHtml(webview, 'pt');

t('HTML carrega o bundle como módulo com nonce', () => {
  const nonce = /nonce-([A-Za-z0-9]+)/.exec(html);
  ok(nonce, 'CSP sem nonce');
  ok(html.includes('<script type="module" nonce="' + nonce[1] + '"'), 'script sem nonce');
  ok(html.includes('draw/main.js'), 'bundle ausente');
});

t('CSP não libera recursos remotos', () => {
  const csp = /Content-Security-Policy" content="([^"]+)"/.exec(html)[1];
  ok(!/https?:/.test(csp), 'CSP com http(s): ' + csp);
  ok(/default-src 'none'/.test(csp), "falta default-src 'none'");
});

t('caminho dos assets (fontes) é absoluto e aponta para media/draw/', () => {
  // Excalidraw resolves font files with new URL(file, ASSET_PATH): a relative path throws.
  ok(/EXCALIDRAW_ASSET_PATH = "webview:[^"]*draw\/"/.test(html), 'asset path ausente ou relativo');
});

t('idioma do editor vira o código do Excalidraw', () => {
  eq(excalidrawLang('pt'), 'pt-BR', 'pt');
  eq(excalidrawLang('de'), 'de-DE', 'de');
  eq(excalidrawLang('en'), 'en', 'en');
  eq(excalidrawLang('xx'), 'en', 'desconhecido');
});

t('bundle da webview foi gerado (npm run build:draw)', () => {
  ok(fs.existsSync(path.join(extRoot, 'media', 'draw', 'main.js')), 'media/draw/main.js não existe');
  ok(fs.existsSync(path.join(extRoot, 'media', 'draw', 'fonts', 'Excalifont')), 'fontes não copiadas');
  ok(!fs.existsSync(path.join(extRoot, 'media', 'draw', 'fonts', 'Xiaolai')), 'fonte CJK não deveria ir no pacote');
});

console.log('\n' + (fail === 0 ? '✔ TODOS OS TESTES PASSARAM' : '✗ FALHAS') + `  (${pass} ok, ${fail} falhas)`);
process.exit(fail === 0 ? 0 : 1);
