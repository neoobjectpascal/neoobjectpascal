// events.js — the widget props that hold an event handler (a function reference).
// Shared by the webview (`window.NpEvents`) and the extension host
// (`require('./media/events.js')`), so codegen, the .npas parser and the builder
// always agree on which props are events.
(function (root, factory) {
  const mod = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = mod;
  if (root) root.NpEvents = mod;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function () {
  'use strict';
  const EVENT_PROPS = Object.freeze(['onClick', 'onChange', 'onSubmit', 'onConfirm', 'onCancel', 'onClose']);
  return { EVENT_PROPS: EVENT_PROPS };
});
