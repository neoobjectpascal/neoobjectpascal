// drawDocument.js — the .draw file format (pure functions, no VS Code API).
//
// A .draw file is an Excalidraw scene saved as JSON, the same schema excalidraw.com
// uses for .excalidraw files, so diagrams can move between the two:
//   { type: "excalidraw", version: 2, source, elements: [], appState: {}, files: {} }
// Only the appState fields worth keeping in a file are written (background colour,
// grid); view state such as zoom, scroll and the selected tool stays in the editor.
'use strict';

const SOURCE = 'neoobjectpascal-vscode';

// appState keys persisted in the file. Everything else is per-session UI state. The grid
// settings are only written while the grid is on, so the defaults Excalidraw fills in on
// load do not count as a change.
const PERSISTED_APP_STATE = ['viewBackgroundColor', 'gridModeEnabled', 'gridSize', 'gridStep'];
const GRID_KEYS = ['gridSize', 'gridStep'];

/** An empty diagram, as written by "New diagram". */
function emptyScene() {
  return { type: 'excalidraw', version: 2, source: SOURCE, elements: [], appState: { viewBackgroundColor: '#ffffff' }, files: {} };
}

/**
 * Parses the text of a .draw file. An empty or whitespace-only file is an empty diagram,
 * so a freshly created file opens without errors.
 * @param {string} text
 * @returns {{ok: true, scene: object} | {ok: false, error: string}}
 */
function parse(text) {
  if (!text || !text.trim()) return { ok: true, scene: emptyScene() };
  let data;
  try {
    data = JSON.parse(text);
  } catch (e) {
    return { ok: false, error: 'JSON inválido: ' + e.message };
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { ok: false, error: 'O arquivo não contém um objeto JSON.' };
  }
  if (data.type !== undefined && data.type !== 'excalidraw') {
    return { ok: false, error: 'Tipo de arquivo desconhecido: ' + JSON.stringify(data.type) };
  }
  if (data.elements !== undefined && !Array.isArray(data.elements)) {
    return { ok: false, error: '"elements" deve ser uma lista.' };
  }
  return {
    ok: true,
    scene: {
      type: 'excalidraw',
      version: typeof data.version === 'number' ? data.version : 2,
      source: typeof data.source === 'string' ? data.source : SOURCE,
      elements: Array.isArray(data.elements) ? data.elements : [],
      appState: pickAppState(data.appState),
      files: isPlainObject(data.files) ? data.files : {},
    },
  };
}

/**
 * Serializes a scene coming from the editor. Deleted elements are dropped and only the
 * files still referenced by an image element are kept, so the file does not grow forever.
 * The output is stable: the same scene always produces the same text.
 * @param {{elements?: object[], appState?: object, files?: object}} scene
 * @returns {string}
 */
function serialize(scene) {
  const elements = (scene.elements || []).filter((el) => el && !el.isDeleted);
  const used = new Set(elements.filter((el) => el.type === 'image' && el.fileId).map((el) => el.fileId));
  const files = {};
  const source = isPlainObject(scene.files) ? scene.files : {};
  for (const id of Object.keys(source).sort()) {
    if (used.has(id)) files[id] = source[id];
  }
  const out = {
    type: 'excalidraw',
    version: 2,
    source: SOURCE,
    elements,
    appState: pickAppState(scene.appState),
    files,
  };
  return JSON.stringify(out, null, 2) + '\n';
}

/**
 * True when two file texts describe the same diagram, ignoring formatting. Used to skip
 * writing a document that would not change and to ignore the echo of our own edits.
 */
function sameScene(a, b) {
  const pa = parse(a);
  const pb = parse(b);
  if (!pa.ok || !pb.ok) return a === b;
  return serialize(pa.scene) === serialize(pb.scene);
}

function pickAppState(appState) {
  const picked = {};
  if (!isPlainObject(appState)) return picked;
  if (appState.viewBackgroundColor != null) picked.viewBackgroundColor = appState.viewBackgroundColor;
  if (appState.gridModeEnabled === true) {
    picked.gridModeEnabled = true;
    for (const key of GRID_KEYS) if (appState[key] != null) picked[key] = appState[key];
  }
  return picked;
}

function isPlainObject(v) {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}

module.exports = { emptyScene, parse, serialize, sameScene, PERSISTED_APP_STATE, SOURCE };
