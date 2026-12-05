// Webview app of the .draw diagram editor: the Excalidraw component, wired to the
// extension host through postMessage. The host owns the file; this side only renders
// it and reports edits. Bundled by scripts/build-draw.js into media/draw/.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Excalidraw, MainMenu, exportToBlob, exportToSvg } from '@excalidraw/excalidraw';
import '@excalidraw/excalidraw/index.css';
import './draw.css';

const vscode = acquireVsCodeApi();
const EDIT_DEBOUNCE_MS = 300;
// After a scene is loaded, Excalidraw normalizes it (missing fields, versions) and reports
// that through onChange; changes in this window are adopted as the baseline, not written.
const SETTLE_MS = 400;

// Labels for the items this editor adds to the Excalidraw main menu.
const LABELS = {
  pt: { svg: 'Exportar como SVG…', png: 'Exportar como PNG…', invalid: 'Este arquivo .draw não pôde ser aberto' },
  en: { svg: 'Export as SVG…', png: 'Export as PNG…', invalid: 'This .draw file could not be opened' },
  de: { svg: 'Als SVG exportieren…', png: 'Als PNG exportieren…', invalid: 'Diese .draw-Datei konnte nicht geöffnet werden' },
  fr: { svg: 'Exporter en SVG…', png: 'Exporter en PNG…', invalid: "Ce fichier .draw n'a pas pu être ouvert" },
  it: { svg: 'Esporta come SVG…', png: 'Esporta come PNG…', invalid: 'Impossibile aprire questo file .draw' },
};

// Same rule as drawDocument.pickAppState: grid settings only while the grid is on.
function pickAppState(appState) {
  const picked = {};
  if (!appState) return picked;
  if (appState.viewBackgroundColor != null) picked.viewBackgroundColor = appState.viewBackgroundColor;
  if (appState.gridModeEnabled === true) {
    picked.gridModeEnabled = true;
    if (appState.gridSize != null) picked.gridSize = appState.gridSize;
    if (appState.gridStep != null) picked.gridStep = appState.gridStep;
  }
  return picked;
}

// Identifies what would be written to disk, so view-only changes (zoom, scroll,
// selection) and the echo of a scene we just loaded do not produce edits.
function sceneKey(elements, appState, files) {
  const els = elements.filter((el) => !el.isDeleted).map((el) => el.id + ':' + el.version).join(',');
  const used = elements.filter((el) => !el.isDeleted && el.type === 'image' && el.fileId && files && files[el.fileId])
    .map((el) => el.fileId).sort().join(',');
  return els + '|' + JSON.stringify(pickAppState(appState)) + '|' + used;
}

function toBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

function App() {
  const [initial, setInitial] = useState(null);   // scene Excalidraw mounts with
  const [mountId, setMountId] = useState(0);      // bumped to remount after an error
  const [error, setError] = useState(null);
  const [theme, setTheme] = useState('light');
  const [lang, setLang] = useState({ code: 'en', ui: 'en' });
  const apiRef = useRef(null);                    // API of the mounted Excalidraw, or null
  const lastKey = useRef(null);
  const timer = useRef(null);
  const pending = useRef(null);                   // edit waiting for the debounce
  const settleUntil = useRef(0);                  // see SETTLE_MS

  // Sends the waiting edit now (before a save, or when the editor is hidden or closed).
  const flush = useCallback(() => {
    clearTimeout(timer.current);
    if (pending.current) {
      vscode.postMessage({ type: 'update', scene: pending.current.scene });
      lastKey.current = pending.current.key;
      pending.current = null;
    }
  }, []);

  // Shows a scene that came from the file (open, undo/redo, revert, Git). A local edit
  // still waiting for the debounce is dropped: the file's version wins.
  const showScene = useCallback((scene) => {
    clearTimeout(timer.current);
    pending.current = null;
    lastKey.current = sceneKey(scene.elements, scene.appState, scene.files || {});
    settleUntil.current = Date.now() + SETTLE_MS;
    const api = apiRef.current;
    if (!api) {
      setInitial(scene);
      return;
    }
    const files = scene.files || {};
    if (Object.keys(files).length) api.addFiles(Object.values(files));
    api.updateScene({ elements: scene.elements, appState: pickAppState(scene.appState) });
  }, []);

  useEffect(() => {
    const onMessage = async (event) => {
      const msg = event.data || {};
      if (msg.type === 'init' || msg.type === 'scene') {
        if (msg.theme) setTheme(msg.theme);
        if (msg.lang) setLang(msg.lang);
        if (msg.error) {
          // Unmount the canvas; it comes back with the file's content once the file is valid.
          clearTimeout(timer.current);
          pending.current = null;
          apiRef.current = null;
          setInitial(null);
          setError(msg.error);
          return;
        }
        if (error !== null || !apiRef.current) setMountId((id) => id + 1);
        setError(null);
        showScene(msg.scene);
      } else if (msg.type === 'theme') {
        setTheme(msg.theme);
      } else if (msg.type === 'lang') {
        setLang(msg.lang);
      } else if (msg.type === 'flush') {
        flush();
      } else if (msg.type === 'export' && apiRef.current) {
        const api = apiRef.current;
        try {
          const elements = api.getSceneElements();
          const appState = { ...api.getAppState(), exportBackground: true, exportWithDarkMode: false };
          const files = api.getFiles();
          if (msg.format === 'svg') {
            const svg = await exportToSvg({ elements, appState, files });
            vscode.postMessage({ type: 'exported', format: 'svg', data: svg.outerHTML });
          } else {
            const blob = await exportToBlob({ elements, appState, files, mimeType: 'image/png', exportPadding: 16 });
            vscode.postMessage({ type: 'exported', format: 'png', data: await toBase64(blob) });
          }
        } catch (e) {
          vscode.postMessage({ type: 'error', message: String((e && e.message) || e) });
        }
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [error, flush, showScene]);

  useEffect(() => {
    const onHide = () => { if (document.visibilityState === 'hidden') flush(); };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', flush);
    vscode.postMessage({ type: 'ready' });
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', flush);
    };
  }, [flush]);

  const onApi = useCallback((api) => { apiRef.current = api; }, []);

  const onChange = useCallback((elements, appState, files) => {
    const key = sceneKey(elements, appState, files);
    if (key === lastKey.current) return;
    if (Date.now() < settleUntil.current) {
      lastKey.current = key;
      return;
    }
    pending.current = { key, scene: { elements, appState: pickAppState(appState), files } };
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, EDIT_DEBOUNCE_MS);
  }, [flush]);

  const onLinkOpen = useCallback((element, event) => {
    event.preventDefault();
    if (element && element.link) vscode.postMessage({ type: 'openLink', url: element.link });
  }, []);

  const labels = LABELS[lang.ui] || LABELS.en;
  if (error) {
    return (
      <div className="draw-error">
        <h2>{labels.invalid}</h2>
        <pre>{error}</pre>
      </div>
    );
  }
  if (!initial) return null;

  return (
    <Excalidraw
      key={mountId}
      excalidrawAPI={onApi}
      initialData={{
        elements: initial.elements,
        appState: { ...pickAppState(initial.appState), theme },
        files: initial.files || {},
        scrollToContent: true,
      }}
      theme={theme}
      langCode={lang.code}
      onChange={onChange}
      onLinkOpen={onLinkOpen}
      UIOptions={{
        canvasActions: {
          loadScene: false, saveToActiveFile: false, export: false, saveAsImage: false,
          toggleTheme: false, changeViewBackgroundColor: true, clearCanvas: true,
        },
      }}
    >
      <MainMenu>
        <MainMenu.Item onSelect={() => vscode.postMessage({ type: 'requestExport', format: 'svg' })}>{labels.svg}</MainMenu.Item>
        <MainMenu.Item onSelect={() => vscode.postMessage({ type: 'requestExport', format: 'png' })}>{labels.png}</MainMenu.Item>
        <MainMenu.Separator />
        <MainMenu.DefaultItems.ClearCanvas />
        <MainMenu.DefaultItems.ChangeCanvasBackground />
        <MainMenu.DefaultItems.Help />
      </MainMenu>
    </Excalidraw>
  );
}

createRoot(document.getElementById('root')).render(<App />);
