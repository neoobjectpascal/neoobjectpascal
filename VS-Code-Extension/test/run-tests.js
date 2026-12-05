#!/usr/bin/env node
// Automated tests for the UI Builder codegen (.xnpas -> .npas).
// Run:  node test/run-tests.js        (codegen golden tests)
//       RUN_JAR=1 node test/run-tests.js   (also smoke-run each on the bundled JAR)
'use strict';
const path = require('path');
const fs = require('fs');
const os = require('os');
const { spawn } = require('child_process');
const { generate } = require('../codegen');
const extensionSrc = fs.readFileSync(path.join(__dirname, '..', 'extension.js'), 'utf8');

let pass = 0, fail = 0;
const gen = (m) => generate(m, 'teste');
function t(name, fn) {
  try { fn(); pass++; console.log('  ✓ ' + name); }
  catch (e) { fail++; console.log('  ✗ ' + name + '\n      ' + e.message); }
}
function has(src, needle) {
  if (src.indexOf(needle) < 0) throw new Error('esperava conter: ' + JSON.stringify(needle));
}
function hasnt(src, needle) {
  if (src.indexOf(needle) >= 0) throw new Error('não deveria conter: ' + JSON.stringify(needle));
}

t('Run/Debug prioriza o arquivo .npas ou .xnpas selecionado', () => {
  has(extensionSrc, 'function resolveRunnableFile(filePath)');
  has(extensionSrc, "const candidate = extension === '.xnpas'");
  has(extensionSrc, 'const selected = getFilePath(uri);');
});

// ── fixtures ──────────────────────────────────────────────────────────────────
const webink = {
  xnpas: 1, target: 'webink',
  state: [{ name: 'cliques', type: 'Integer', initial: '0' }],
  handlers: [{ name: 'registrar', returns: 'Boolean', params: [], body: 'cliques := cliques + 1;\nreturn true;' }],
  screens: [
    { route: '/', name: 'home', root: { type: 'Page', props: {}, children: [
      { type: 'Navbar', props: {}, children: [{ type: 'Heading', props: { level: 3, text: 'Acme' } }] },
      { type: 'Grid', props: { cols: 3 }, children: [
        { type: 'StatCard', props: { label: 'Cliques', value: '=cliques' } },
      ] },
      { type: 'Table', props: { columns: ['A', 'B'], rows: [['1', '2']] } },
      { type: 'Select', props: { options: ['x', 'y'] } },
      { type: 'Chart', props: { type: 'bar', data: { labels: ['Jan'], datasets: [{ label: 'V', data: [10] }] } } },
      { type: 'Button', props: { text: 'Ok "x"', onClick: '@registrar' } },
    ] } },
    { route: '/sobre', name: 'sobre', root: { type: 'Page', props: {}, children: [] } },
  ],
  title: 'Acme',
};
const terminalink = {
  xnpas: 1, target: 'terminalink',
  state: [{ name: 'nome', type: 'String', initial: '' }],
  handlers: [
    { name: 'onNome', returns: 'Boolean', params: ['v'], body: 'nome := v;\nreturn true;' },
    { name: 'irSobre', returns: 'Boolean', params: [], body: 'navigate("sobre");\nreturn true;' },
  ],
  screens: [
    { name: 'ui', route: '', root: { type: 'VBox', props: { padding: 1, border: 'round', borderColor: 'cyan' }, children: [
      { type: 'Text', props: { text: 'Cadastro', color: 'cyan', bold: true } },
      { type: 'TextInput', props: { placeholder: 'nome', onChange: '@onNome' } },
      { type: 'Select', props: { options: [{ label: 'A', value: '1' }] } },
      { type: 'UnorderedList', props: { items: ['x', 'y'], marker: '-' } },
      { type: 'VBox', props: {}, children: [] },
      { type: 'ConfirmInput', props: { onConfirm: '@irSobre' } },
    ] } },
    { name: 'sobre', route: '', root: { type: 'VBox', props: {}, children: [{ type: 'Text', props: { text: 'Sobre' } }] } },
  ],
};
const modalModel = {
  xnpas: 1, target: 'webink',
  state: [{ name: 'confirmacaoAberta', type: 'Boolean', initial: 'false' }],
  handlers: [
    { name: 'abrirConfirmacao', returns: 'Boolean', params: [], body: 'confirmacaoAberta := true;\nreturn true;' },
    { name: 'fecharConfirmacao', returns: 'Boolean', params: [], body: 'confirmacaoAberta := false;\nreturn true;' },
  ],
  screens: [{ route: '/', name: 'home', root: { type: 'Page', props: {}, children: [
    { type: 'Button', props: { text: 'Abrir', onClick: '@abrirConfirmacao' } },
  ] }, modals: [{ name: 'confirmacao', root: { type: 'Modal', props: {
    title: 'Confirmar', open: '=confirmacaoAberta', onClose: '@fecharConfirmacao', closeOnBackdrop: true,
  }, children: [{ type: 'Text', props: { text: 'Tem certeza?' } }] } }] }],
};
const desktopink = {
  xnpas: 1, target: 'desktopink', title: 'Desktop Acme',
  desktop: { centered: true, maximized: false, width: 1024, height: 720, theme: 'dark' },
  state: [{ name: 'mostrarAjuda', type: 'Boolean', initial: 'false' }], handlers: [],
  screens: [{ name: 'screen', route: '', root: { type: 'Window', props: {}, children: [
    { type: 'Heading', props: { text: 'Painel', level: 1 } },
  ] }, modals: [{ name: 'ajuda', root: { type: 'Modal', props: { title: 'Ajuda', open: '=mostrarAjuda' }, children: [
    { type: 'Text', props: { text: 'Conteúdo' } },
  ] } }] }],
};

// ── codegen golden tests ──────────────────────────────────────────────────────
console.log('Codegen — WebInk');
const w = gen(webink);
t('uses webink + header', () => { has(w, 'uses webink;'); has(w, 'GERADO por teste.xnpas'); });
t('rotas em render', () => has(w, 'render(#{ "/": home, "/sobre": sobre }, #{ title: "Acme" });'));
t('state var + init', () => { has(w, 'var cliques: Integer;'); has(w, 'cliques := 0;'); });
t('handler function', () => has(w, 'function registrar(): Boolean'));
t('handler gerado recebe marcador navegável', () => has(w, '// @ui-handler registrar'));
t('evento = referência de função (sem aspas)', () => { has(w, 'onClick: registrar'); hasnt(w, 'onClick: "registrar"'); });
t('=expr vira expressão bare', () => has(w, 'value: cliques'));
t('Table colunas/linhas', () => has(w, 'columns: ["A", "B"], rows: [["1", "2"]]'));
t('Select options array', () => has(w, 'options: ["x", "y"]'));
t('Chart data aninhado', () => has(w, 'data: #{ labels: ["Jan"], datasets: [#{ label: "V", data: [10] }] }'));
t('escape de aspas no texto', () => has(w, 'text: "Ok \\"x\\""'));
t('container vazio (WebInk sem filhos)', () => has(w, 'return Page(#{});'));

console.log('Codegen — modais');
const modalSrc = gen(modalModel);
t('modal de screen.modals é anexado à raiz', () => has(modalSrc, 'Modal(#{ name: "confirmacao", title: "Confirmar", open: confirmacaoAberta, onClose: fecharConfirmacao, closeOnBackdrop: true }, ['));
t('ações de abrir e fechar usam estado booleano', () => { has(modalSrc, 'confirmacaoAberta := true;'); has(modalSrc, 'confirmacaoAberta := false;'); });

console.log('Codegen — DesktopInk');
const desk = gen(desktopink);
t('uses desktopink e render de tela única', () => { has(desk, 'uses desktopink;'); has(desk, 'render(#{ screen: screen }, #{ title: "Desktop Acme", centered: true, maximized: false, width: 1024, height: 720, theme: "dark" });'); });
t('DesktopInk anexa modal à janela', () => has(desk, 'Modal(#{ name: "ajuda", title: "Ajuda", open: mostrarAjuda }, ['));

console.log('Codegen — TerminalInk');
const tk = gen(terminalink);
t('uses terminalink', () => has(tk, 'uses terminalink;'));
t('telas nomeadas em render', () => has(tk, 'render(#{ ui: ui, sobre: sobre });'));
t('texto posicional', () => has(tk, 'Text(#{ color: "cyan", bold: true }, "Cadastro")'));
t('TextInput com onChange bare', () => has(tk, 'onChange: onNome'));
t('Select options como records', () => has(tk, 'Select(#{ options: [#{ label: "A", value: "1" }] })'));
t('lista expandida em Item', () => { has(tk, 'UnorderedList(#{ marker: "-" }, ['); has(tk, 'Item(#{}, "x")'); });
t('VBox vazio', () => has(tk, 'VBox(#{}, [])'));
t('ConfirmInput onConfirm', () => has(tk, 'ConfirmInput(#{ onConfirm: irSobre })'));
t('navigate no handler', () => has(tk, 'navigate("sobre");'));
const terminalModal = {
  xnpas: 1, target: 'terminalink', state: [], handlers: [],
  screens: [{ name: 'ui', route: '', root: { type: 'VBox', props: {}, children: [] }, modals: [
    { name: 'ajuda', root: { type: 'Modal', props: { title: 'Ajuda', open: false }, children: [{ type: 'Text', props: { text: 'Atalhos' } }] } },
  ] }],
};
const tm = gen(terminalModal);
t('TerminalInk emite Modal com conteúdo', () => has(tm, 'Modal(#{ name: "ajuda", title: "Ajuda", open: false }, ['));

console.log('Codegen — visible / fx-binding / foco');
// visible como condição (fx) e como false fixo.
const visModel = {
  xnpas: 1, target: 'webink',
  state: [{ name: 'mostrar', type: 'Boolean', initial: 'true' }],
  screens: [{ route: '/', name: 'home', root: { type: 'Page', props: {}, children: [
    { type: 'Text', props: { text: 'condicional', visible: '=mostrar' } },
    { type: 'Text', props: { text: 'oculto', visible: '=false' } },
    { type: 'Text', props: { text: 'sempre' } },
  ] } }],
};
const vis = gen(visModel);
t('visible expressão vira bare', () => has(vis, 'visible: mostrar'));
t('visible false fixo', () => has(vis, 'visible: false'));
t('sem visible quando ausente', () => { has(vis, 'Text(#{ text: "sempre" })'); hasnt(vis, 'visible: sempre'); });
// Dados vindos de variável (fx): Table.rows, Select.options, Chart.data, ProgressBar.value.
const fxModel = {
  xnpas: 1, target: 'webink',
  state: [{ name: 'linhas', type: 'Object', initial: '' }, { name: 'pct', type: 'Integer', initial: '0' }],
  screens: [{ route: '/', name: 'home', root: { type: 'Page', props: {}, children: [
    { type: 'Table', props: { columns: ['A'], rows: '=linhas' } },
    { type: 'Select', props: { options: '=linhas' } },
    { type: 'Chart', props: { type: 'bar', data: '=linhas' } },
    { type: 'ProgressBar', props: { value: '=pct' } },
  ] } }],
};
const fx = gen(fxModel);
t('Table rows fx bare', () => { has(fx, 'rows: linhas'); hasnt(fx, 'rows: "=linhas"'); });
t('Select options fx bare', () => has(fx, 'options: linhas'));
t('Chart data fx bare', () => has(fx, 'data: linhas'));
t('ProgressBar value fx bare', () => has(fx, 'value: pct'));
// TerminalInk: key + autoFocus como props e focus() no handler.
const focusModel = {
  xnpas: 1, target: 'terminalink',
  handlers: [{ name: 'aoConfirmar', returns: 'Boolean', params: [], body: 'focus("email");\nreturn true;' }],
  screens: [{ name: 'ui', route: '', root: { type: 'VBox', props: {}, children: [
    { type: 'TextInput', props: { placeholder: 'nome', key: 'nome', autoFocus: true, onSubmit: '@aoConfirmar' } },
    { type: 'TextInput', props: { placeholder: 'email', key: 'email' } },
  ] } }],
};
const fk = gen(focusModel);
t('key + autoFocus como props', () => has(fk, 'key: "nome", autoFocus: true'));
t('focus() no handler', () => has(fk, 'focus("email");'));

console.log('Codegen — casos de borda');
t('modelo inválido lança', () => {
  let threw = false; try { generate(null, 'x'); } catch (e) { threw = true; }
  if (!threw) throw new Error('deveria lançar para modelo inválido');
});
t('sem handlers/estado ainda gera', () => {
  const s = gen({ xnpas: 1, target: 'webink', screens: [{ route: '/', name: 'home', root: { type: 'Page', props: {}, children: [] } }] });
  has(s, 'render(#{ "/": home }');
});

console.log('Round-trip — .npas de volta para o modelo (.xnpas)');
const { parse, isGenerated } = require('../npasParser');
// A ida-e-volta é estável quando regerar a partir do modelo importado devolve
// exatamente a mesma fonte: é essa igualdade que impede os dois arquivos de
// ficarem se atualizando em laço.
function roundTrip(name, model) {
  t(name + ' — regerar é idempotente', () => {
    const a = gen(model);
    const b = gen(parse(a));
    if (a !== b) {
      const al = a.split('\n'), bl = b.split('\n');
      for (let i = 0; i < Math.max(al.length, bl.length); i++) {
        if (al[i] !== bl[i]) throw new Error('linha ' + (i + 1) + '\n      gerado:    ' + al[i] + '\n      reimportado: ' + bl[i]);
      }
      throw new Error('fontes diferentes');
    }
  });
}
roundTrip('WebInk', webink);
roundTrip('TerminalInk', terminalink);
roundTrip('visible/fx', visModel);
roundTrip('dados vinculados (fx)', fxModel);
roundTrip('foco TerminalInk', focusModel);
roundTrip('modais', modalModel);
roundTrip('modal TerminalInk', terminalModal);
roundTrip('DesktopInk', desktopink);

// Bibliotecas extras (uses além da biblioteca de interface).
const comUses = Object.assign({}, desktopink, { uses: ['internal.collections', 'internal.string'] });
roundTrip('DesktopInk com uses extras', comUses);
roundTrip('WebInk com uses extras', Object.assign({}, webink, { uses: ['internal.collections'] }));
roundTrip('TerminalInk com uses extras', Object.assign({}, terminalink, { uses: ['internal.math'] }));

console.log('Bibliotecas extras (uses)');
t('codegen escreve os uses extras depois do uses da interface', () => {
  has(gen(comUses), 'uses desktopink;\nuses internal.collections;\nuses internal.string;\n');
});
t('codegen ignora uses inválido, repetido ou de interface', () => {
  const s = gen(Object.assign({}, desktopink, { uses: ['internal.collections', 'internal.collections', 'webink', 'x; WriteLn(1)', ''] }));
  has(s, 'uses desktopink;\nuses internal.collections;\n\n');
  hasnt(s, 'uses webink;');
  hasnt(s, 'WriteLn(1)');
});
t('importador guarda os uses extras e mantém o alvo', () => {
  const m = parse(gen(comUses));
  if (m.target !== 'desktopink') throw new Error('target: ' + m.target);
  if (JSON.stringify(m.uses) !== JSON.stringify(['internal.collections', 'internal.string'])) throw new Error(JSON.stringify(m.uses));
});
t('importador aceita uses extra antes do uses da interface', () => {
  const src = gen(desktopink).replace('uses desktopink;', 'uses internal.collections;\nuses desktopink;');
  const m = parse(src);
  if (m.target !== 'desktopink') throw new Error('target: ' + m.target);
  if (JSON.stringify(m.uses) !== JSON.stringify(['internal.collections'])) throw new Error(JSON.stringify(m.uses));
});
t('importador recusa duas bibliotecas de interface', () => {
  const src = gen(desktopink).replace('uses desktopink;', 'uses desktopink;\nuses webink;');
  let erro = null;
  try { parse(src); } catch (e) { erro = e; }
  if (!erro || !/interface/.test(erro.message)) throw new Error('deveria recusar: ' + (erro && erro.message));
});
t('estado Object iniciado com lista ou registro volta igual (não vira undefined)', () => {
  const m = Object.assign({}, desktopink, { state: [
    { name: 'membros', type: 'Object', initial: '[]' },
    { name: 'linhas', type: 'Object', initial: '[["Ana", "Admin"], ["Bia", "Editor"]]' },
    { name: 'filtro', type: 'Object', initial: '#{ ativo: true }' },
    { name: 'vazio', type: 'Object', initial: 'null' },
  ] });
  const src = gen(m);
  has(src, 'membros := [];');
  const back = parse(src).state.map((s) => s.name + '=' + s.initial).join(' | ');
  if (back !== 'membros=[] | linhas=[["Ana", "Admin"], ["Bia", "Editor"]] | filtro=#{ ativo: true } | vazio=null') throw new Error(back);
  if (gen(parse(src)) !== src) throw new Error('regerar mudou a fonte');
});
t('sem uses extras o modelo não ganha o campo', () => {
  if ('uses' in parse(gen(desktopink))) throw new Error('campo uses não deveria existir');
});

const rtW = parse(gen(webink));
t('target e rotas preservados', () => {
  if (rtW.target !== 'webink') throw new Error('target: ' + rtW.target);
  const rotas = rtW.screens.map((s) => s.route + '=' + s.name).join(',');
  if (rotas !== '/=home,/sobre=sobre') throw new Error('rotas: ' + rotas);
});
t('title preservado', () => { if (rtW.title !== 'Acme') throw new Error('title: ' + rtW.title); });
t('estado com nome, tipo e inicial', () => {
  const s = rtW.state[0];
  if (s.name !== 'cliques' || s.type !== 'Integer' || s.initial !== '0') throw new Error(JSON.stringify(s));
});
t('handler com assinatura e corpo', () => {
  const h = rtW.handlers[0];
  if (h.name !== 'registrar' || h.returns !== 'Boolean') throw new Error(JSON.stringify(h));
  if (h.body !== 'cliques := cliques + 1;\nreturn true;') throw new Error(JSON.stringify(h.body));
});
t('evento volta como @handler e fx como =expr', () => {
  const kids = rtW.screens[0].root.children;
  const botao = kids.find((n) => n.type === 'Button');
  const stat = kids.find((n) => n.type === 'Grid').children[0];
  if (botao.props.onClick !== '@registrar') throw new Error('onClick: ' + botao.props.onClick);
  if (stat.props.value !== '=cliques') throw new Error('value: ' + stat.props.value);
});
t('aspas escapadas voltam ao texto original', () => {
  const botao = rtW.screens[0].root.children.find((n) => n.type === 'Button');
  if (botao.props.text !== 'Ok "x"') throw new Error(JSON.stringify(botao.props.text));
});
t('props aninhadas (Chart) e arrays preservados', () => {
  const chart = rtW.screens[0].root.children.find((n) => n.type === 'Chart');
  if (JSON.stringify(chart.props.data) !== JSON.stringify(webink.screens[0].root.children[4].props.data))
    throw new Error(JSON.stringify(chart.props.data));
});
t('todo nó importado recebe id', () => {
  const ids = [];
  const walk = (n) => { ids.push(n.id); (n.children || []).forEach(walk); };
  rtW.screens.forEach((s) => walk(s.root));
  if (ids.some((i) => !i)) throw new Error('nó sem id');
  if (new Set(ids).size !== ids.length) throw new Error('ids repetidos');
});
const rtT = parse(gen(terminalink));
t('TerminalInk — texto posicional e itens de lista', () => {
  const kids = rtT.screens[0].root.children;
  if (kids[0].props.text !== 'Cadastro') throw new Error('text: ' + kids[0].props.text);
  const lista = kids.find((n) => n.type === 'UnorderedList');
  if (JSON.stringify(lista.props.items) !== '["x","y"]') throw new Error('items: ' + JSON.stringify(lista.props.items));
  if (rtT.screens[0].route !== '') throw new Error('tela de terminal não tem rota');
});
t('expressão com operador não vira string', () => {
  const m = { xnpas: 1, target: 'terminalink', screens: [{ name: 'ui', route: '', root: { type: 'VBox', props: {}, children: [
    { type: 'Text', props: { text: '="Olá, " + nome' } },
  ] } }] };
  const n = parse(gen(m)).screens[0].root.children[0];
  if (n.props.text !== '="Olá, " + nome') throw new Error(JSON.stringify(n.props.text));
});
const rtModal = parse(modalSrc);
t('modal volta para screen.modals com conteúdo e onClose', () => {
  const modal = rtModal.screens[0].modals[0];
  if (!modal || modal.root.type !== 'Modal') throw new Error('modal ausente');
  if (modal.name !== 'confirmacao') throw new Error('nome: ' + modal.name);
  if (modal.root.props.open !== '=confirmacaoAberta') throw new Error('open: ' + modal.root.props.open);
  if (modal.root.props.onClose !== '@fecharConfirmacao') throw new Error('onClose: ' + modal.root.props.onClose);
  if (modal.root.children[0].props.text !== 'Tem certeza?') throw new Error('conteúdo do modal perdido');
});
const rtDesk = parse(desk);
t('DesktopInk restaura opções, tela e modal', () => {
  if (rtDesk.target !== 'desktopink' || rtDesk.screens[0].name !== 'screen') throw new Error(JSON.stringify(rtDesk));
  if (rtDesk.title !== 'Desktop Acme' || rtDesk.desktop.theme !== 'dark' || rtDesk.desktop.width !== 1024) throw new Error(JSON.stringify(rtDesk.desktop));
  if (rtDesk.screens[0].modals[0].name !== 'ajuda') throw new Error('modal não preservado');
});

console.log('Round-trip — recusas');
t('isGenerated só aceita arquivo com a marca', () => {
  if (!isGenerated(gen(webink))) throw new Error('deveria reconhecer o gerado');
  if (isGenerated('uses webink;\n\nbegin\nend.\n')) throw new Error('não deveria reconhecer o escrito à mão');
});
function refuses(name, src) {
  t(name, () => {
    let threw = false;
    try { parse(src); } catch (e) { threw = true; }
    if (!threw) throw new Error('deveria recusar');
  });
}
refuses('.npas escrito à mão é recusado', 'uses webink;\n\nbegin\n    render(#{ "/": home });\nend.\n');
refuses('.npas vazio é recusado', '');
refuses('componente sem fechamento é recusado',
  '// GERADO por teste.xnpas — NeoObjectPascal UI Builder\nuses webink;\n\nfunction home(): Object\nbegin\n    return Page(#{ ;\nend;\n\nbegin\n    render(#{ "/": home });\nend.\n');
refuses('sem render(...) é recusado',
  '// GERADO por teste.xnpas — NeoObjectPascal UI Builder\nuses webink;\n\nbegin\nend.\n');
refuses('tela citada sem function é recusada',
  '// GERADO por teste.xnpas — NeoObjectPascal UI Builder\nuses webink;\n\nbegin\n    render(#{ "/": home });\nend.\n');

console.log('Canvas — área de soltura dos containers vazios');
const builderSrc = fs.readFileSync(path.join(__dirname, '..', 'media', 'builder.js'), 'utf8');
const builderCss = fs.readFileSync(path.join(__dirname, '..', 'media', 'builder.css'), 'utf8');
t('container vazio ganha classe e placeholder', () => {
  has(builderSrc, "elm.classList.add('is-empty')");
  has(builderSrc, "hint.className = 'drop-hint'");
});
t('placeholder não entra na contagem de filhos', () => {
  // dropIndex conta ':scope > [data-id]'; o placeholder não tem data-id.
  hasnt(builderSrc, "hint.setAttribute('data-id'");
});
t('CSS dá altura ao container vazio e espalha o hint no Grid', () => {
  has(builderCss, '[data-id].is-empty');
  has(builderCss, '.wk-grid > .drop-hint { grid-column: 1 / -1; }');
});
t('dropIndex decide nos dois eixos', () => has(builderSrc, 'function dropIndex(containerEl, x, y)'));

console.log('i18n — dicionário e cobertura');
global.window = global;
const NpI18n = require('../media/i18n');
require('../media/i18n'); // also attaches global.NpI18n
require('../media/widgets-webink');
require('../media/widgets-terminalink');
require('../media/widgets-desktopink');
t('DesktopInk Table pré-visualiza linhas vinculadas sem interromper o canvas', () => {
  const html = global.DesktopInkWidgets.def('Table').preview({ props: { columns: ['Nome'], rows: '=membros' } }, '');
  if (!html.includes('membros')) throw new Error('binding de linhas não foi exibido');
});
t('5 idiomas (pt/en/de/fr/it)', () => {
  if (NpI18n.langs.join(',') !== 'pt,en,de,fr,it') throw new Error('idiomas: ' + NpI18n.langs);
});
t('normalize aceita locale composto e cai em pt', () => {
  if (NpI18n.normalize('pt-BR') !== 'pt') throw new Error('pt-BR');
  if (NpI18n.normalize('de') !== 'de') throw new Error('de');
  if (NpI18n.normalize('xx') !== 'pt') throw new Error('fallback');
});
t('tr traduz e cai de volta no PT', () => {
  if (NpI18n.tr('Propriedades', 'en') !== 'Properties') throw new Error('en');
  if (NpI18n.tr('Propriedades', 'de') !== 'Eigenschaften') throw new Error('de');
  if (NpI18n.tr('Propriedades', 'pt') !== 'Propriedades') throw new Error('pt identity');
  if (NpI18n.tr('__inexistente__', 'fr') !== '__inexistente__') throw new Error('fallback');
});
t('placeholders {name}/{base} preservados na tradução', () => {
  const s = NpI18n.tr('Arraste um componente da paleta para dentro do {name} para começar.', 'it');
  if (s.indexOf('{name}') < 0) throw new Error('perdeu {name}');
});
t('todos os rótulos de campo e grupos têm tradução (de)', () => {
  const KEEP = new Set(['className (Tailwind)', 'Padding', 'Placeholder', 'Layout', 'Feedback',
    'Delta (opcional)', 'Rota (href)', 'Variante']);
   const EVENTS = new Set(['onClick', 'onChange', 'onSubmit', 'onConfirm', 'onCancel', 'onClose']);
  const miss = [];
  for (const R of [global.WebInkWidgets, global.TerminalInkWidgets, global.DesktopInkWidgets]) {
    for (const g of R.groups) if (NpI18n.tr(g, 'de') === g && !KEEP.has(g)) miss.push('grupo ' + g);
    for (const def of Object.values(R.defs))
      for (const f of (def.fields || []))
        if (f.label && f.kind !== 'event' && !EVENTS.has(f.label) && !KEEP.has(f.label) && NpI18n.tr(f.label, 'de') === f.label)
          miss.push(f.label);
  }
  if (miss.length) throw new Error('sem tradução: ' + miss.join(', '));
});

// ── optional: smoke-run on the bundled JAR ────────────────────────────────────
async function jarSmoke() {
  const jar = path.join(__dirname, '..', 'bin', 'neoobjectpascal.jar');
  if (!fs.existsSync(jar)) { console.log('JAR não encontrado — pulando smoke test.'); return; }
  console.log('Smoke test no interpretador (JAR)');
  for (const [label, model, env] of [
    ['WebInk', webink, { WEBINK_NO_BROWSER: '1' }],
    ['TerminalInk', terminalink, {}],
    ['DesktopInk', desktopink, {}],
  ]) {
    const file = path.join(os.tmpdir(), 'xnpas-smoke-' + label + '.npas');
    fs.writeFileSync(file, gen(model), 'utf8');
    const err = await new Promise((resolve) => {
      const p = spawn('java', ['-Djava.awt.headless=true', '-jar', jar, file], { env: Object.assign({}, process.env, env) });
      let out = '';
      p.stdout.on('data', (d) => { out += d; });
      p.stderr.on('data', (d) => { out += d; });
      const timer = setTimeout(() => p.kill('SIGKILL'), 3500);
      p.on('close', () => { clearTimeout(timer); resolve(out); });
      p.on('error', () => { clearTimeout(timer); resolve('SPAWN_ERROR'); });
    });
    const parseErr = /erros? de sintaxe|^Erro: |mismatched input|missing |extraneous input|no viable alternative|Cannot access|Exception in thread|SPAWN_ERROR/m.test(err);
    t(label + ' parseia/executa no JAR', () => { if (parseErr) throw new Error('erro de parse/execução:\n' + err.slice(0, 400)); });
  }
}

t('Capacidades DAP do adaptador batem com as do DAPServer (Java)', () => {
  const adapter = fs.readFileSync(path.join(__dirname, '..', 'debugAdapter.js'), 'utf8');
  const java = path.join(__dirname, '..', '..', 'NeoObjectPascal', 'src', 'main', 'java', 'com', 'neoobjectpascal', 'DAPServer.java');
  if (!fs.existsSync(java)) return; // packaged extension without the interpreter sources
  const server = fs.readFileSync(java, 'utf8');
  for (const cap of ['supportsConfigurationDoneRequest', 'supportsEvaluateForHovers', 'supportsSetVariable']) {
    const a = new RegExp(cap + ':\\s*(true|false)').exec(adapter);
    const j = new RegExp('"' + cap + '",\\s*(true|false)').exec(server);
    if (!a || !j) throw new Error('capacidade ausente: ' + cap);
    if (a[1] !== j[1]) throw new Error(cap + ': adaptador=' + a[1] + ' java=' + j[1]);
  }
});

(async () => {
  if (process.env.RUN_JAR === '1') await jarSmoke();
  console.log('\n' + (fail === 0 ? '✔ TODOS OS TESTES PASSARAM' : '✗ FALHAS') + `  (${pass} ok, ${fail} falhas)`);
  process.exit(fail === 0 ? 0 : 1);
})();
