// drawEditor.js — CustomTextEditorProvider for .draw diagrams (Excalidraw in a webview).
// The .draw file is the TextDocument: edits from the canvas are applied with a
// WorkspaceEdit, so dirty state, save, auto-save and Git work as for any text file.
// Changes made outside the canvas (Git, another editor) are pushed back to it.
'use strict';
const vscode = require('vscode');
const crypto = require('crypto');
const drawDocument = require('./drawDocument');
const { resolveLang } = require('./sync');

const VIEW_TYPE = 'neoobjectpascal.drawEditor';

// UI Builder language -> Excalidraw langCode.
const EXCALIDRAW_LANGS = { pt: 'pt-BR', en: 'en', de: 'de-DE', fr: 'fr-FR', it: 'it-IT' };
function excalidrawLang(lang) {
  return EXCALIDRAW_LANGS[lang] || 'en';
}

function nonce() {
  return crypto.randomBytes(18).toString('base64').replace(/[^A-Za-z0-9]/g, '');
}

class DrawEditorProvider {
  constructor(context) {
    this.context = context;
    this.activePanel = null; // the focused .draw editor, target of the export commands
  }

  static register(context) {
    const provider = new DrawEditorProvider(context);
    const registration = vscode.window.registerCustomEditorProvider(VIEW_TYPE, provider, {
      webviewOptions: { retainContextWhenHidden: true },
      supportsMultipleEditorsPerDocument: false,
    });
    return { provider, registration };
  }

  /** Theme for the canvas: the setting, or the VS Code colour theme when it is "auto". */
  theme() {
    const setting = vscode.workspace.getConfiguration('neoobjectpascal').get('draw.theme', 'auto');
    if (setting === 'light' || setting === 'dark') return setting;
    const kind = vscode.window.activeColorTheme ? vscode.window.activeColorTheme.kind : 1;
    return kind === 2 || kind === 3 ? 'dark' : 'light'; // Dark, HighContrast (dark)
  }

  lang() {
    const ui = resolveLang();
    return { ui, code: excalidrawLang(ui) };
  }

  async resolveCustomTextEditor(document, panel) {
    const webview = panel.webview;
    webview.options = {
      enableScripts: true,
      localResourceRoots: [vscode.Uri.joinPath(this.context.extensionUri, 'media', 'draw')],
    };
    webview.html = this.getHtml(webview, this.lang().ui);

    // Text of the edit we are applying right now. Its change event is our own echo and is
    // skipped once; any other change (undo, redo, revert, Git) is sent to the canvas.
    let applying = null;
    const sceneMessage = (type) => {
      const parsed = drawDocument.parse(document.getText());
      return parsed.ok
        ? { type, scene: parsed.scene, theme: this.theme(), lang: this.lang() }
        : { type, error: parsed.error, theme: this.theme(), lang: this.lang() };
    };

    const subs = [
      vscode.workspace.onDidChangeTextDocument((e) => {
        if (e.document.uri.toString() !== document.uri.toString() || e.contentChanges.length === 0) return;
        if (applying !== null && drawDocument.sameScene(document.getText(), applying)) {
          applying = null;
          return;
        }
        webview.postMessage(sceneMessage('scene'));
      }),
      vscode.window.onDidChangeActiveColorTheme(() => webview.postMessage({ type: 'theme', theme: this.theme() })),
      vscode.workspace.onDidChangeConfiguration((e) => {
        if (e.affectsConfiguration('neoobjectpascal.draw.theme')) webview.postMessage({ type: 'theme', theme: this.theme() });
        if (e.affectsConfiguration('neoobjectpascal.uiBuilder.language')) webview.postMessage({ type: 'lang', lang: this.lang() });
      }),
      panel.onDidChangeViewState(() => {
        if (panel.active) this.activePanel = panel;
        else if (this.activePanel === panel) this.activePanel = null;
        if (!panel.visible) webview.postMessage({ type: 'flush' }); // send a pending stroke now
      }),
      vscode.workspace.onWillSaveTextDocument((e) => {
        if (e.document.uri.toString() === document.uri.toString()) webview.postMessage({ type: 'flush' });
      }),
    ];
    if (panel.active) this.activePanel = panel;
    panel.onDidDispose(() => {
      subs.forEach((s) => s.dispose());
      if (this.activePanel === panel) this.activePanel = null;
    });

    webview.onDidReceiveMessage(async (msg) => {
      switch (msg && msg.type) {
        case 'ready':
          webview.postMessage(sceneMessage('init'));
          break;
        case 'update': {
          const scene = msg.scene;
          if (!scene || !Array.isArray(scene.elements)) break;
          const text = drawDocument.serialize(scene);
          if (drawDocument.sameScene(document.getText(), text)) break;
          applying = text;
          try {
            const applied = await this.replaceText(document, text);
            if (!applied) vscode.window.showErrorMessage('NeoObjectPascal (.draw): não foi possível gravar a alteração no arquivo.');
          } finally {
            applying = null;
          }
          break;
        }
        case 'requestExport':
          await this.export(panel, msg.format);
          break;
        case 'exported':
          await this.saveExport(document, msg.format, msg.data);
          break;
        case 'openLink':
          await this.openLink(msg.url);
          break;
        case 'error':
          vscode.window.showErrorMessage('NeoObjectPascal (.draw): ' + msg.message);
          break;
      }
    });
  }

  replaceText(document, text) {
    const edit = new vscode.WorkspaceEdit();
    edit.replace(document.uri, new vscode.Range(0, 0, document.lineCount, 0), text);
    return vscode.workspace.applyEdit(edit);
  }

  /** Asks the webview to render the image; it answers with an "exported" message. */
  export(panel, format) {
    if (format !== 'svg' && format !== 'png') return undefined;
    return panel.webview.postMessage({ type: 'export', format });
  }

  /** Export command entry point: exports the focused .draw editor. */
  exportActive(format) {
    const panel = this.activePanel;
    if (!panel) {
      vscode.window.showInformationMessage('Abra um diagrama .draw para exportar.');
      return;
    }
    this.export(panel, format);
  }

  async saveExport(document, format, data) {
    if (typeof data !== 'string' || (format !== 'svg' && format !== 'png')) return;
    const base = document.uri.path.replace(/\.draw$/i, '');
    const target = await vscode.window.showSaveDialog({
      defaultUri: document.uri.with({ path: base + '.' + format }),
      filters: format === 'svg' ? { SVG: ['svg'] } : { PNG: ['png'] },
    });
    if (!target) return;
    const bytes = format === 'svg' ? Buffer.from(data, 'utf8') : Buffer.from(data, 'base64');
    await vscode.workspace.fs.writeFile(target, bytes);
    vscode.window.showInformationMessage('Diagrama exportado: ' + target.path.split('/').pop());
  }

  /** Only web links leave the editor; anything else (file:, command:, javascript:) is ignored. */
  async openLink(url) {
    if (typeof url !== 'string' || !/^https?:\/\//i.test(url)) return;
    await vscode.env.openExternal(vscode.Uri.parse(url));
  }

  getHtml(webview, uiLang) {
    const n = nonce();
    const base = vscode.Uri.joinPath(this.context.extensionUri, 'media', 'draw');
    const asset = (file) => webview.asWebviewUri(vscode.Uri.joinPath(base, file)).toString();
    const assetPath = webview.asWebviewUri(base).toString().replace(/\/?$/, '/');
    const src = webview.cspSource;
    const csp = [
      "default-src 'none'",
      `img-src ${src} data: blob:`,
      `font-src ${src} data:`,
      `style-src ${src} 'unsafe-inline'`,
      // wasm-unsafe-eval: Excalidraw resizes pasted images and subsets fonts with WebAssembly.
      `script-src 'nonce-${n}' ${src} 'wasm-unsafe-eval'`,
      `worker-src ${src} blob: data:`,
      `connect-src ${src} data: blob:`,
    ].join('; ');
    return `<!DOCTYPE html>
<html lang="${uiLang || 'en'}">
<head>
<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<link rel="stylesheet" href="${asset('main.css')}">
<title>Diagrama</title>
</head>
<body>
<div id="root"></div>
<script nonce="${n}">window.EXCALIDRAW_ASSET_PATH = ${JSON.stringify(assetPath)};</script>
<script type="module" nonce="${n}" src="${asset('main.js')}"></script>
</body>
</html>`;
  }
}

module.exports = { DrawEditorProvider, excalidrawLang, VIEW_TYPE };
