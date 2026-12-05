#!/usr/bin/env node
// Tests for sync.js — the .xnpas ⇄ .npas arbitration — against real files on
// disk, with the `vscode` module stubbed (the host API is not available here).
// Run:  node test/sync-tests.js
'use strict';
const Module = require('module');
const fs = require('fs');
const os = require('os');
const path = require('path');

let pass = 0, fail = 0;
function t(name, fn) {
  try { fn(); pass++; console.log('  ✓ ' + name); }
  catch (e) { fail++; console.log('  ✗ ' + name + '\n      ' + e.message); }
}
function eq(actual, expected, what) {
  if (actual !== expected) throw new Error(what + ': esperava ' + JSON.stringify(expected) + ' e veio ' + JSON.stringify(actual));
}

// ── stub of the VS Code host API ─────────────────────────────────────────────
const config = { 'uiBuilder.sync': 'bidirectional', 'uiBuilder.language': 'pt' };
const warnings = [];
const updates = [];
const vscode = {
  env: { language: 'pt' },
  ConfigurationTarget: { Global: 1 },
  Uri: { file: (p) => ({ fsPath: p, toString: () => 'file://' + p }) },
  Range: function () {},
  WorkspaceEdit: function () {
    this.replace = (uri, range, text) => { this._uri = uri; this._text = text; };
  },
  window: { showWarningMessage: (m) => { warnings.push(m); return Promise.resolve(undefined); } },
  workspace: {
    textDocuments: [],
    getConfiguration: () => ({
      get: (k, d) => (k in config ? config[k] : d),
      update: async (k, v, target) => { updates.push({ k, v, target }); },
    }),
    fs: {
      stat: async (u) => ({ mtime: fs.statSync(u.fsPath).mtimeMs }),
      readFile: async (u) => fs.readFileSync(u.fsPath),
      writeFile: async (u, buf) => fs.writeFileSync(u.fsPath, buf),
    },
    openTextDocument: async (u) => ({
      getText: () => fs.readFileSync(u.fsPath, 'utf8'),
      lineCount: fs.readFileSync(u.fsPath, 'utf8').split('\n').length,
      save: async () => true,
    }),
    applyEdit: async (e) => { fs.writeFileSync(e._uri.fsPath, e._text); return true; },
  },
};
const load = Module._load;
Module._load = function (request) {
  return request === 'vscode' ? vscode : load.apply(this, arguments);
};

const sync = require('../sync');
const { generate } = require('../codegen');

// ── fixture ──────────────────────────────────────────────────────────────────
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'npas-sync-'));
const xnpas = vscode.Uri.file(path.join(dir, 'teste.xnpas'));
const npas = vscode.Uri.file(path.join(dir, 'teste.npas'));
const model = {
  xnpas: 1, target: 'webink', state: [], handlers: [],
  screens: [{ route: '/', name: 'home', root: { id: 'n1', type: 'Page', props: {}, children: [
    { id: 'n2', type: 'Heading', props: { level: 1, text: 'Painel' } },
   ] }, modals: [{ name: 'ajuda', root: { id: 'n3', type: 'Modal', props: { title: 'Ajuda', open: false }, children: [
     { id: 'n4', type: 'Text', props: { text: 'Conteúdo' } },
   ] } }] }],
};
const read = (u) => fs.readFileSync(u.fsPath, 'utf8');
const write = (u, s) => fs.writeFileSync(u.fsPath, s);
// Age a file forward so the arbitration has an unambiguous winner.
const touch = (u, msAhead) => {
  const when = (Date.now() + msAhead) / 1000;
  fs.utimesSync(u.fsPath, when, when);
};
const textOf = (m) => m.screens[0].root.children[0].props.text;

(async () => {
  console.log('Sync — arbitragem .xnpas ⇄ .npas');
  write(xnpas, JSON.stringify(model, null, 2));

  const r1 = await sync.arbitrate(xnpas);
  t('gera o .npas quando só existe o .xnpas', () => {
    eq(r1, 'toNpas', 'direção');
    if (!fs.existsSync(npas.fsPath)) throw new Error('.npas não foi criado');
  });
  const gerado = read(npas);

  const mtimeBefore = fs.statSync(npas.fsPath).mtimeMs;
  await new Promise((r) => setTimeout(r, 30));
  await sync.arbitrate(xnpas);
  t('não reescreve quando o conteúdo seria igual', () => {
    eq(fs.statSync(npas.fsPath).mtimeMs, mtimeBefore, 'mtime do .npas');
  });

  write(npas, gerado.replace('"Painel"', '"Painel Novo"'));
  touch(npas, 5000);
  const r3 = await sync.arbitrate(xnpas);
  t('o .npas mais recente atualiza o .xnpas', () => {
    eq(r3, 'toXnpas', 'direção');
    eq(textOf(JSON.parse(read(xnpas))), 'Painel Novo', 'texto importado');
  });
  t('a importação preserva screen.modals', () => {
    const imported = JSON.parse(read(xnpas)).screens[0].modals;
    if (!imported || imported.length !== 1 || imported[0].root.props.title !== 'Ajuda') throw new Error(JSON.stringify(imported));
  });

  const x4 = read(xnpas), n4 = read(npas);
  await sync.arbitrate(xnpas);
  await sync.arbitrate(xnpas);
  t('o sincronismo estabiliza (sem pingue-pongue)', () => {
    eq(read(xnpas), x4, '.xnpas');
    eq(read(npas), n4, '.npas');
  });

  const m5 = JSON.parse(x4);
  m5.screens[0].root.children[0].props.text = 'Do editor visual';
  write(xnpas, JSON.stringify(m5, null, 2));
  touch(xnpas, 9000);
  await sync.arbitrate(xnpas);
  t('o .xnpas mais recente atualiza o .npas', () => {
    if (read(npas).indexOf('"Do editor visual"') < 0) throw new Error('.npas não foi regerado');
  });

  // Desenho com alterações não salvas no editor visual: o .npas não entra.
  const naoSalvo = read(xnpas);
  write(npas, read(npas).replace('"Do editor visual"', '"Do codigo"'));
  touch(npas, 12000);
  vscode.workspace.textDocuments = [{ uri: xnpas, isDirty: true }];
  const avisosAntes = warnings.length;
  const rDirty = await sync.arbitrate(xnpas);
  vscode.workspace.textDocuments = [];
  t('.xnpas com alterações não salvas bloqueia a importação', () => {
    eq(rDirty, 'none', 'direção');
    eq(read(xnpas), naoSalvo, '.xnpas');
    eq(warnings.length, avisosAntes + 1, 'avisos mostrados');
  });

  const preservado = read(xnpas);
  write(npas, 'uses webink;\n\nbegin\n    WriteLn("oi");\nend.\n');
  touch(npas, 20000);
  const avisosAntesMao = warnings.length;
  const rMao = await sync.arbitrate(xnpas);
  t('.npas escrito à mão não sobrescreve o .xnpas', () => {
    eq(rMao, 'none', 'direção');
    eq(read(xnpas), preservado, '.xnpas');
    eq(warnings.length, avisosAntesMao + 1, 'avisos mostrados');
  });

  config['uiBuilder.sync'] = 'xnpasFirst';
  const r7 = await sync.arbitrate(xnpas);
  t('o modo xnpasFirst mantém o sentido único', () => {
    eq(r7, 'toNpas', 'direção');
    eq(read(npas), generate(m5, 'teste'), '.npas regerado');
  });
  config['uiBuilder.sync'] = 'bidirectional';

  const desktopXnpas = vscode.Uri.file(path.join(dir, 'desktop.xnpas'));
  const desktopNpas = vscode.Uri.file(path.join(dir, 'desktop.npas'));
  const desktopModel = {
    xnpas: 1, target: 'desktopink', title: 'Desktop',
    desktop: { centered: true, maximized: false, width: 900, height: 650, theme: 'light' },
    state: [], handlers: [], screens: [{ name: 'screen', route: '', root: { type: 'Window', props: {}, children: [] },
      modals: [{ name: 'ajuda', root: { type: 'Modal', props: { title: 'Ajuda' }, children: [] } }] }],
  };
  write(desktopXnpas, JSON.stringify(desktopModel, null, 2));
  await sync.arbitrate(desktopXnpas);
  write(desktopNpas, read(desktopNpas).replace('title: "Desktop"', 'title: "Desktop Novo"'));
  touch(desktopNpas, 30000);
  const desktopDirection = await sync.arbitrate(desktopXnpas);
  t('DesktopInk sincroniza opções e modais do .npas', () => {
    eq(desktopDirection, 'toXnpas', 'direção');
    const imported = JSON.parse(read(desktopXnpas));
    if (imported.target !== 'desktopink' || imported.title !== 'Desktop Novo') throw new Error(JSON.stringify(imported));
    if (imported.screens[0].modals[0].name !== 'ajuda') throw new Error('modal não preservado');
  });

  // .npas mais recente com uma biblioteca extra: entra no .xnpas sem trocar o alvo.
  write(desktopNpas, read(desktopNpas).replace('uses desktopink;', 'uses desktopink;\nuses internal.collections;'));
  touch(desktopNpas, 40000);
  const rUses = await sync.arbitrate(desktopXnpas);
  t('uses extra no .npas mais recente vai para o .xnpas', () => {
    eq(rUses, 'toXnpas', 'direção');
    const imported = JSON.parse(read(desktopXnpas));
    eq(imported.target, 'desktopink', 'target');
    eq(JSON.stringify(imported.uses), '["internal.collections"]', 'uses');
  });

  // .npas aberto com alterações não salvas: o .xnpas mais recente não o sobrescreve.
  const npasAntes = read(desktopNpas);
  const mDirty = JSON.parse(read(desktopXnpas));
  mDirty.title = 'Do editor visual';
  write(desktopXnpas, JSON.stringify(mDirty, null, 2));
  touch(desktopXnpas, 50000);
  vscode.workspace.textDocuments = [{ uri: desktopNpas, isDirty: true }];
  const avisosNpas = warnings.length;
  await sync.arbitrate(desktopXnpas);
  vscode.workspace.textDocuments = [];
  t('.npas com alterações não salvas não é sobrescrito', () => {
    eq(read(desktopNpas), npasAntes, '.npas');
    eq(warnings.length, avisosNpas + 1, 'avisos mostrados');
  });

  // Vigia de arquivos: mudanças feitas fora do VS Code (Git, outro editor, um agente).
  console.log('Sync — vigia de arquivos (o mais recente vence)');
  const watchers = [];
  vscode.workspace.createFileSystemWatcher = (glob) => {
    const w = { glob, handlers: {}, disposed: false };
    w.onDidChange = (fn) => { w.handlers.change = fn; return { dispose() {} }; };
    w.onDidCreate = (fn) => { w.handlers.create = fn; return { dispose() {} }; };
    w.dispose = () => { w.disposed = true; };
    watchers.push(w);
    return w;
  };
  const vigia = sync.registerPairWatcher({ delayMs: 20 });
  const w0 = watchers[0];
  const settle = () => new Promise((r) => setTimeout(r, 150));
  t('vigia observa .npas e .xnpas', () => {
    if (!w0 || !/npas/.test(w0.glob) || !/xnpas/.test(w0.glob)) throw new Error('glob: ' + (w0 && w0.glob));
  });

  write(desktopNpas, read(desktopNpas).replace(/(screen: screen \}, #\{ title: )"[^"]*"/, '$1"Editado por fora"'));
  touch(desktopNpas, 60000);
  w0.handlers.change(desktopNpas);
  w0.handlers.change(desktopNpas);   // eventos repetidos viram uma única sincronização
  await settle();
  t('.npas alterado por fora atualiza o .xnpas', () => {
    eq(JSON.parse(read(desktopXnpas)).title, 'Editado por fora', 'title');
  });

  const mFora = JSON.parse(read(desktopXnpas));
  mFora.title = 'Xnpas por fora';
  write(desktopXnpas, JSON.stringify(mFora, null, 2));
  touch(desktopXnpas, 70000);
  w0.handlers.change(desktopXnpas);
  await settle();
  t('.xnpas alterado por fora regera o .npas', () => {
    if (read(desktopNpas).indexOf('title: "Xnpas por fora"') < 0) throw new Error('.npas não foi regerado');
  });

  config['uiBuilder.sync'] = 'xnpasFirst';
  const npasXF = read(desktopNpas).replace('title: "Xnpas por fora"', 'title: "Ignorado"');
  write(desktopNpas, npasXF);
  touch(desktopNpas, 80000);
  w0.handlers.change(desktopNpas);
  await settle();
  config['uiBuilder.sync'] = 'bidirectional';
  t('no modo xnpasFirst a vigia não reage ao .npas', () => {
    eq(read(desktopNpas), npasXF, '.npas');
    eq(JSON.parse(read(desktopXnpas)).title, 'Xnpas por fora', '.xnpas');
  });

  vigia.dispose();
  t('dispose libera a vigia', () => { if (!w0.disposed) throw new Error('vigia não liberada'); });

  await sync.saveLanguage('en-US');
  t('saveLanguage grava o idioma normalizado nas configurações globais', () => {
    const last = updates[updates.length - 1];
    eq(last && last.k, 'uiBuilder.language', 'chave');
    eq(last.v, 'en', 'valor');
    eq(last.target, vscode.ConfigurationTarget.Global, 'escopo');
  });
  t('uiBuilder.js só usa identificadores importados para o idioma', () => {
    const src = fs.readFileSync(path.join(__dirname, '..', 'uiBuilder.js'), 'utf8');
    if (/\bNpI18n\b/.test(src) && !/require\(['"]\.\/media\/i18n/.test(src)) throw new Error('NpI18n usado sem require');
  });

  fs.rmSync(dir, { recursive: true, force: true });
  console.log('\n' + (fail === 0 ? '✔ TODOS OS TESTES PASSARAM' : '✗ FALHAS') + `  (${pass} ok, ${fail} falhas)`);
  process.exit(fail === 0 ? 0 : 1);
})();
